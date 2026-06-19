import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { supabase } from '../../lib/supabaseClient.js'
import { productRow, productCardFromRow, formatCurrency } from '../../services/productService.js'
import { createStorefrontOrder } from '../../services/orderService.js'

const paymentInstructions = [
  'قم بتحويل إجمالي مبلغ الطلب إلى رقم المحفظة الموضح أعلاه.',
  'التقط صورة واضحة لرسالة تأكيد المعاملة الناجحة.',
  'قم بتحميل الصورة أدناه أو أرسلها عبر واتساب.',
]

function Icon({ children, className = '' }) {
  return (
    <span className={`material-symbols-outlined payment-icon ${className}`} aria-hidden="true">
      {children}
    </span>
  )
}

function PaymentOption({ active, description, icon, label, onClick }) {
  return (
    <button
      className={`payment-method-card${active ? ' payment-method-card--active' : ''}`}
      type="button"
      onClick={onClick}
    >
      <Icon className="payment-method-card__icon">{icon}</Icon>
      <span>
        <strong>{label}</strong>
        <small>{description}</small>
      </span>
    </button>
  )
}

function OrderSummaryPanel({ activeItems, shippingFee, subtotal, total }) {
  return (
    <aside className="payment-summary" aria-label="ملخص الطلب">
      <h2>ملخص الطلب</h2>
      <div className="payment-summary__items">
        {activeItems.map((cartLine) => (
          <article className="payment-summary-item" key={cartLine.id}>
            <div className="payment-summary-item__image">
              <img src={cartLine.product.imageUrl} alt={cartLine.product.imageAlt} />
            </div>
            <div>
              <h3>{cartLine.product.title}</h3>
              <p>{cartLine.detail}</p>
              <strong>{formatCurrency(cartLine.product.price * cartLine.quantity)}</strong>
            </div>
          </article>
        ))}
      </div>
      <dl className="payment-totals">
        <div>
          <dt>المجموع الفرعي</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
        <div>
          <dt>الشحن</dt>
          <dd>{formatCurrency(shippingFee)}</dd>
        </div>
        <div className="payment-totals__grand">
          <dt>الإجمالي</dt>
          <dd>{formatCurrency(total)}</dd>
        </div>
      </dl>
    </aside>
  )
}

export default function PaymentPage() {
  const [searchParams] = useSearchParams()
  const quickBuyId = searchParams.get('quick_buy')

  const { isLoadingSession, user } = useAuthSession()
  const { selectedItems, shippingFee: cartShippingFee } = useCart()
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [proofFileName, setProofFileName] = useState('')
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)

  const [isLoadingProduct, setIsLoadingProduct] = useState(false)
  const [quickBuyProduct, setQuickBuyProduct] = useState(null)

  const [addressForm, setAddressForm] = useState({
    name: '',
    phone: '',
    address: '',
  })
  const [isEditingAddress, setIsEditingAddress] = useState(true)

  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // Load single product if in quick buy mode
  useEffect(() => {
    if (quickBuyId) {
      setIsLoadingProduct(true)
      productRow(quickBuyId)
        .then((data) => {
          if (data) {
            setQuickBuyProduct(productCardFromRow(data))
          }
        })
        .catch((err) => {
          console.error('Failed to load product for quick buy:', err)
          setErrorMessage('تعذر تحميل بيانات المنتج المحدد.')
        })
        .finally(() => {
          setIsLoadingProduct(false)
        })
    }
  }, [quickBuyId])

  // Load saved address
  useEffect(() => {
    if (isLoadingSession) return

    if (user) {
      supabase
        .from('customers')
        .select('full_name, phone, address')
        .eq('id', user.id)
        .maybeSingle()
        .then(({ data, error }) => {
          if (!error && data) {
            setAddressForm({
              name: data.full_name || '',
              phone: data.phone || '',
              address: data.address || '',
            })
            if (data.address && data.phone && data.full_name) {
              setIsEditingAddress(false)
            }
          }
        })
    } else {
      const saved = localStorage.getItem('melano_guest_address')
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          setAddressForm({
            name: parsed.name || '',
            phone: parsed.phone || '',
            address: parsed.address || '',
          })
          if (parsed.address && parsed.phone && parsed.name) {
            setIsEditingAddress(false)
          }
        } catch (e) {
          // Ignore
        }
      }
    }
  }, [isLoadingSession, user])

  // Determine active checkout items — use selected items from cart, or quick buy product
  const activeItems = useMemo(() => {
    if (quickBuyId) {
      if (quickBuyProduct) {
        return [
          {
            id: `quick-buy-${quickBuyProduct.id}`,
            product: quickBuyProduct,
            quantity: 1,
            detail: 'شراء سريع',
          },
        ]
      }
      return []
    }
    return selectedItems
  }, [quickBuyId, quickBuyProduct, selectedItems])

  const shippingFee = cartShippingFee

  const subtotal = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [activeItems],
  )
  const total = subtotal + shippingFee

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    if (isEditingAddress) {
      setErrorMessage('يرجى تأكيد عنوان الشحن أولاً بالضغط على زر "تأكيد العنوان".')
      return
    }

    if (!addressForm.name.trim() || !addressForm.phone.trim() || !addressForm.address.trim()) {
      setErrorMessage('يرجى إدخال وتأكيد كافة بيانات العنوان أولاً.')
      return
    }

    setIsConfirming(true)

    try {
      const itemsPayload = activeItems.map((item) => ({
        productId: item.product.id,
        name: item.product.title,
        sku: item.product.sku || '',
        quantity: item.quantity,
        unitPrice: item.product.price,
        imageUrl: item.product.imageUrl || '',
      }))

      const orderData = await createStorefrontOrder({
        customerId: user?.id || null,
        shippingAddress: `${addressForm.name} | ${addressForm.phone} | ${addressForm.address}`,
        totalAmount: total,
        currency: 'EGP',
        items: itemsPayload,
      })

      // Update customer address in DB or LocalStorage
      if (user) {
        await supabase
          .from('customers')
          .update({
            full_name: addressForm.name.trim(),
            phone: addressForm.phone.trim(),
            address: addressForm.address.trim(),
          })
          .eq('id', user.id)
      } else {
        localStorage.setItem('melano_guest_address', JSON.stringify(addressForm))
      }

      setConfirmedOrderNumber(orderData.order_number)
      setIsConfirmed(true)
    } catch (err) {
      console.error(err)
      setErrorMessage(err.message || 'تعذر إتمام الطلب، يرجى المحاولة مرة أخرى.')
    } finally {
      setIsConfirming(false)
    }
  }

  return (
    <div className="payment-page" dir="rtl">
      <main className="payment-main app-container">
        <header className="payment-hero">
          <h1>إتمام الدفع</h1>
          <p>أكمل عملية الشراء باستخدام طرق الدفع الآمنة لدينا.</p>
        </header>

        {errorMessage && (
          <div className="payment-error-message" style={{
            color: '#ba1a1a',
            background: '#ffdad6',
            padding: 'var(--space-2) var(--space-3)',
            marginBottom: 'var(--space-4)',
            borderRadius: 'var(--radius-md)',
            fontWeight: '600'
          }}>
            {errorMessage}
          </div>
        )}

        {isLoadingProduct ? (
          <p style={{ color: 'var(--color-on-surface-variant)', marginBottom: 'var(--space-4)' }}>جاري تحميل تفاصيل المنتج...</p>
        ) : (
          <form className="payment-layout" onSubmit={handleSubmit}>
            <div className="payment-content">
              <section className="payment-panel" aria-labelledby="payment-method-title">
                <h2 id="payment-method-title">
                  <Icon>account_balance_wallet</Icon>
                  اختيار طريقة الدفع
                </h2>

                <div className="payment-method-grid">
                  <PaymentOption
                    active={paymentMethod === 'cash'}
                    description="ادفع عند استلام طلبك"
                    icon="payments"
                    label="الدفع عند الاستلام"
                    onClick={() => setPaymentMethod('cash')}
                  />
                  <PaymentOption
                    active={paymentMethod === 'wallet'}
                    description="فودافون كاش / إنستا باي"
                    icon="account_balance"
                    label="المحافظ الإلكترونية"
                    onClick={() => setPaymentMethod('wallet')}
                  />
                </div>

                {paymentMethod === 'cash' ? (
                  <div className="payment-cash-note">
                    <Icon>payments</Icon>
                    <p>ستقوم بدفع قيمة طلبك نقداً في لحظة التسليم. يرجى التأكد من توفر المبلغ المطلوب لتسهيل عملية الاستلام.</p>
                  </div>
                ) : (
                  <div className="payment-wallet-details">
                    <div className="payment-wallet-grid">
                      <div className="payment-wallet-box">
                        <span>رقم المحفظة / إنستا باي</span>
                        <div>
                          <button aria-label="نسخ رقم المحفظة" type="button" onClick={() => navigator.clipboard.writeText('01013857887')}>
                            <Icon>content_copy</Icon>
                          </button>
                          <strong dir="ltr">010 1385 7887</strong>
                        </div>
                      </div>
                      <div className="payment-wallet-box payment-wallet-box--soft">
                        <span>طريقة التحويل</span>
                        <strong>أرسل عبر إنستا باي على الرقم</strong>
                        <small style={{ display: 'block', marginTop: 'var(--space-1)', fontWeight: 400, fontSize: '0.82rem', lineHeight: 1.5 }}>
                          عند إتمام الطلب سيظهر لك رقم الطلب — برجاء الاحتفاظ به وأخذ لقطة شاشة
                        </small>
                      </div>
                    </div>

                    <div className="payment-instructions">
                      <h3>التعليمات</h3>
                      <ul>
                        {paymentInstructions.map((instruction) => (
                          <li key={instruction}>
                            <Icon>check_circle</Icon>
                            <span>{instruction}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <label className="payment-upload">
                      <input
                        accept="image/*,.pdf"
                        type="file"
                        onChange={(event) => setProofFileName(event.target.files?.[0]?.name ?? '')}
                      />
                      <Icon>{proofFileName ? 'task_alt' : 'cloud_upload'}</Icon>
                      <strong>{proofFileName ? 'تم إرفاق الملف' : 'تحميل صورة الدفع'}</strong>
                      <span>{proofFileName || 'JPEG, PNG أو PDF (بحد أقصى 5 ميجابايت)'}</span>
                    </label>

                    <a className="payment-whatsapp" href="https://wa.me/201013857887">
                      تأكيد عبر واتساب
                    </a>
                  </div>
                )}
              </section>

              <section className="payment-address" aria-labelledby="shipping-address-title">
                <h2 id="shipping-address-title">عنوان الشحن</h2>
                {isEditingAddress ? (
                  <div className="payment-address-form">
                    <div className="payment-address-grid">
                      <div className="field">
                        <label htmlFor="shipping-name">الاسم الكامل</label>
                        <input
                          type="text"
                          id="shipping-name"
                          value={addressForm.name}
                          onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                          required
                          placeholder="مثال: أحمد محمد"
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="shipping-phone">رقم الهاتف</label>
                        <input
                          type="text"
                          id="shipping-phone"
                          value={addressForm.phone}
                          onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                          required
                          style={{ direction: 'ltr', textAlign: 'right' }}
                          placeholder="+20 10..."
                        />
                      </div>
                    </div>
                    <div className="field" style={{ marginTop: 'var(--space-3)' }}>
                      <label htmlFor="shipping-address">العنوان بالتفصيل</label>
                      <input
                        type="text"
                        id="shipping-address"
                        value={addressForm.address}
                        onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                        required
                        placeholder="المحافظة، المدينة، اسم الشارع، رقم المبنى والشقة"
                      />
                    </div>
                    <button
                      type="button"
                      className="payment-address-save-toggle"
                      disabled={!addressForm.name.trim() || !addressForm.phone.trim() || !addressForm.address.trim()}
                      onClick={() => setIsEditingAddress(false)}
                    >
                      تأكيد العنوان
                    </button>
                  </div>
                ) : (
                  <div className="payment-address-display">
                    <dl>
                      <div>
                        <dt>الاسم الكامل</dt>
                        <dd>{addressForm.name}</dd>
                      </div>
                      <div>
                        <dt>رقم الهاتف</dt>
                        <dd>{addressForm.phone}</dd>
                      </div>
                      <div className="payment-address__wide">
                        <dt>العنوان بالتفصيل</dt>
                        <dd>{addressForm.address}</dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      className="payment-address-edit-toggle"
                      onClick={() => setIsEditingAddress(true)}
                    >
                      تعديل العنوان
                    </button>
                  </div>
                )}
              </section>
            </div>

            <div className="payment-sidebar">
              <OrderSummaryPanel
                activeItems={activeItems}
                shippingFee={shippingFee}
                subtotal={subtotal}
                total={total}
              />
              <button className="payment-confirm" disabled={isConfirming} type="submit">
                {isConfirming ? 'جاري المعالجة...' : 'تأكيد الطلب'}
                <Icon>{isConfirming ? 'progress_activity' : 'arrow_back'}</Icon>
              </button>
              <p className="payment-secure-note">
                <Icon>lock</Icon>
                دفع آمن ومشفّر
              </p>
            </div>
          </form>
        )}
      </main>

      {isConfirmed ? (
        <div className="payment-success" role="status" aria-live="polite">
          <div className="payment-success__backdrop" />
          <section className="payment-success__dialog">
            <Icon>check_circle</Icon>
            <h2>تم تأكيد الطلب</h2>
            <p>شكراً لاختياركم ميلانو. تم تقديم طلبكم رقم {confirmedOrderNumber} بنجاح.</p>
            <a href="/collection">العودة للتسوق</a>
          </section>
        </div>
      ) : null}
    </div>
  )
}
