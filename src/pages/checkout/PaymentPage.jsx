import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useSeo } from '../../hooks/useSeo.js'
import { useCart } from '../../context/CartContext.jsx'
import { supabase } from '../../lib/supabaseClient.js'
import { productRow, productCardFromRow } from '../../services/productService.js'
import { createStorefrontOrder } from '../../services/orderService.js'
import { fetchPaymentSettings } from '../../services/cartService.js'
import { MelanoLoader } from '../../components/common/MelanoLoader.jsx'
import { useCheckoutTotals } from '../../features/checkout/useCheckoutTotals.js'
import { useShippingAddresses, generateAddressId } from '../../features/checkout/useShippingAddresses.js'
import OrderSummaryPanel from '../../features/checkout/OrderSummaryPanel.jsx'
import ShippingForm from '../../features/checkout/ShippingForm.jsx'
import WalletProofUpload, {
  CashOnDeliveryNote,
  Icon,
  PaymentMethodSelector,
} from '../../features/checkout/WalletProofUpload.jsx'
import { getWhatsAppPhone } from '../../features/checkout/paymentUtils.js'

export default function PaymentPage() {
  useSeo({
    title: 'إتمام عملية الشراء والدفع',
    noindex: true,
  })
  const [searchParams] = useSearchParams()
  const quickBuyId = searchParams.get('quick_buy')

  const { isLoadingSession, user } = useAuthSession()
  const { selectedItems, freeShippingThreshold } = useCart()
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)

  const [codFee, setCodFee] = useState(0)
  const [customerPhone, setCustomerPhone] = useState('01013857887')
  const [walletNumber, setWalletNumber] = useState('01013857887')
  const [instapayAddress, setInstapayAddress] = useState('')
  const [instapayPhone, setInstapayPhone] = useState('')

  useEffect(() => {
    fetchPaymentSettings()
      .then(({ codFee, customerPhone: phone, walletNumber: num, instapayAddress: address, instapayPhone: instaPhone }) => {
        setCodFee(codFee)
        setCustomerPhone(phone)
        setWalletNumber(num)
        setInstapayAddress(address)
        setInstapayPhone(instaPhone)
      })
      .catch((err) => console.error('Failed to load payment settings:', err))
  }, [])

  const [isLoadingProduct, setIsLoadingProduct] = useState(!!quickBuyId)
  const [quickBuyProduct, setQuickBuyProduct] = useState(null)

  const shipping = useShippingAddresses({ user, isLoadingSession })
  const { addressForm, isEditingAddress, addresses } = shipping
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (quickBuyId) {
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

  const { subtotal, shippingFee, total } = useCheckoutTotals({ activeItems, paymentMethod, codFee })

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
        quantity: item.quantity,
        unitPrice: item.product.price,
        imageUrl: item.product.imageUrl || '',
      }))

      const orderData = await createStorefrontOrder({
        customerId: user?.id || null,
        shippingAddress: `${addressForm.name} | ${addressForm.phone} | ${addressForm.address} | طريقة الدفع: ${paymentMethod === 'cash' ? 'كاش (الدفع عند الاستلام)' : 'إلكتروني'}`,
        totalAmount: total,
        currency: 'EGP',
        items: itemsPayload,
        paymentMethod: paymentMethod === 'cash' ? 'cash' : 'wallet',
      })

      if (user) {
        let updatedAddresses = [...addresses]
        const formAddressClean = addressForm.address.trim()
        const matchedIndex = updatedAddresses.findIndex(addr =>
          addr.recipient === addressForm.name.trim() &&
          addr.phone === addressForm.phone.trim() &&
          (`${addr.street}, ${addr.city}` === formAddressClean || addr.street === formAddressClean)
        )

        if (matchedIndex === -1) {
          const newAddress = {
            id: generateAddressId(),
            title: `عنوان شحن - ${new Date().toLocaleDateString('ar-EG')}`,
            recipient: addressForm.name.trim(),
            street: addressForm.address.trim(),
            city: '',
            phone: addressForm.phone.trim(),
            isDefault: updatedAddresses.length === 0
          }
          updatedAddresses.push(newAddress)
        }

        await supabase
          .from('customers')
          .update({
            full_name: addressForm.name.trim(),
            phone: addressForm.phone.trim(),
            address: JSON.stringify(updatedAddresses)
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

        {(errorMessage || shipping.errorMessage) && (
          <div className="payment-error-message" style={{
            color: '#ba1a1a',
            background: '#ffdad6',
            padding: 'var(--space-2) var(--space-3)',
            marginBottom: 'var(--space-4)',
            borderRadius: 'var(--radius-md)',
            fontWeight: '600'
          }}>
            {errorMessage || shipping.errorMessage}
          </div>
        )}

        {isLoadingProduct ? (
          <MelanoLoader message="جاري تحميل تفاصيل المنتج..." minHeight="30vh" />
        ) : (
          <form className="payment-layout" onSubmit={handleSubmit}>
            <div className="payment-content">
              <section className="payment-panel" aria-labelledby="payment-method-title">
                <h2 id="payment-method-title">
                  <Icon>account_balance_wallet</Icon>
                  اختيار طريقة الدفع
                </h2>

                <PaymentMethodSelector paymentMethod={paymentMethod} onChange={setPaymentMethod} />

                {paymentMethod === 'cash' ? (
                  <CashOnDeliveryNote />
                ) : (
                  <WalletProofUpload
                    walletNumber={walletNumber}
                    instapayAddress={instapayAddress}
                    instapayPhone={instapayPhone}
                    customerPhone={customerPhone}
                  />
                )}
              </section>
              <ShippingForm user={user} {...shipping} />
            </div>

            <div className="payment-sidebar">
              <OrderSummaryPanel
                activeItems={activeItems}
                shippingFee={shippingFee}
                subtotal={subtotal}
                total={total}
                codFee={codFee}
                paymentMethod={paymentMethod}
                freeShippingThreshold={freeShippingThreshold}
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
          <div className="payment-success__backdrop" onClick={() => setIsConfirmed(false)} />
          <section className="payment-success__dialog">
            <button
              type="button"
              onClick={() => setIsConfirmed(false)}
              aria-label="إغلاق النافذة"
              style={{
                position: 'absolute',
                top: 'var(--space-2)',
                right: 'var(--space-2)',
                border: 0,
                background: 'transparent',
                cursor: 'pointer',
                padding: 'var(--space-1)',
                display: 'inline-flex',
                color: 'var(--color-on-surface-variant)'
              }}
            >
              <Icon>close</Icon>
            </button>
            <Icon>check_circle</Icon>
            <h2>تم تأكيد الطلب</h2>
            <p>شكراً لاختياركم ميلانو. تم تقديم طلبكم رقم <strong style={{ color: 'var(--color-primary)', fontSize: '1.1em' }}>{confirmedOrderNumber}</strong> بنجاح.</p>

            {paymentMethod === 'cash' && (
              <div style={{
                background: 'var(--color-surface-container-low)',
                border: '1px solid var(--color-outline-variant)',
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-md)',
                marginBlock: 'var(--space-2)',
                width: '100%',
                display: 'grid',
                gap: 'var(--space-2)',
                textAlign: 'center'
              }}>
                <div style={{ display: 'flex', gap: 'var(--space-1)', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
                  <Icon>info</Icon>
                  <strong style={{ fontSize: 'var(--font-size-label-md)' }}>تأكيد الطلب مطلوب:</strong>
                </div>
                <p style={{ margin: 0, color: 'var(--color-on-surface)', fontSize: 'var(--font-size-body-md)', fontWeight: '600', lineHeight: 1.5 }}>
                  برجاء ارسال رسالة الي خدمة العملاء لتاكيد الطلب وارسال رقم الطلب
                </p>
                <div style={{
                  fontSize: 'var(--font-size-headline-sm)',
                  fontWeight: 'bold',
                  color: 'var(--color-primary)',
                  letterSpacing: '0.05em',
                  fontFamily: 'var(--font-heading)',
                  paddingBlock: 'var(--space-1)',
                  background: 'var(--color-surface-container-high)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px dashed var(--color-outline-variant)'
                }}>
                  {confirmedOrderNumber}
                </div>
                <p style={{ margin: 0, color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-label-sm)' }}>
                  (يرجى الاحتفاظ برقم الطلب لتأكيده مع خدمة العملاء)
                </p>
                <a
                  className="payment-whatsapp"
                  href={`https://wa.me/${getWhatsAppPhone(customerPhone)}?text=${encodeURIComponent(`مرحباً خدمة العملاء، أود تأكيد طلبي رقم: ${confirmedOrderNumber} (الدفع عند الاستلام)`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    marginTop: 'var(--space-1)',
                    textDecoration: 'none',
                    borderRadius: 'var(--radius-md)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '2.75rem',
                    width: '100%'
                  }}
                >
                  <Icon style={{ marginLeft: 'var(--space-1)' }}>chat</Icon>
                  تأكيد رقم الطلب عبر واتساب
                </a>
              </div>
            )}

            {paymentMethod === 'wallet' && (
              <div style={{
                background: 'var(--color-surface-container-low)',
                border: '1px solid var(--color-outline-variant)',
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-md)',
                marginBlock: 'var(--space-2)',
                width: '100%',
                display: 'grid',
                gap: 'var(--space-2)',
                textAlign: 'center'
              }}>
                <div style={{ display: 'flex', gap: 'var(--space-1)', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
                  <Icon>info</Icon>
                  <strong style={{ fontSize: 'var(--font-size-label-md)' }}>تأكيد الدفع مطلوب:</strong>
                </div>
                <p style={{ margin: 0, color: 'var(--color-on-surface)', fontSize: 'var(--font-size-body-md)', fontWeight: '600', lineHeight: 1.5 }}>
                  برجاء إرسال صورة التحويل لخدمة العملاء مع رقم الطلب لتأكيد الدفع
                </p>
                <div style={{
                  fontSize: 'var(--font-size-headline-sm)',
                  fontWeight: 'bold',
                  color: 'var(--color-primary)',
                  letterSpacing: '0.05em',
                  fontFamily: 'var(--font-heading)',
                  paddingBlock: 'var(--space-1)',
                  background: 'var(--color-surface-container-high)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px dashed var(--color-outline-variant)'
                }}>
                  {confirmedOrderNumber}
                </div>
                <p style={{ margin: 0, color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-label-sm)' }}>
                  (يرجى إرفاق لقطة شاشة لعملية التحويل الناجحة مع رقم الطلب)
                </p>
                <a
                  className="payment-whatsapp"
                  href={`https://wa.me/${getWhatsAppPhone(customerPhone)}?text=${encodeURIComponent(`مرحباً خدمة العملاء، أود تأكيد الدفع لطلبي رقم: ${confirmedOrderNumber} (المحافظ الإلكترونية). مرفق صورة التحويل:`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    marginTop: 'var(--space-1)',
                    textDecoration: 'none',
                    borderRadius: 'var(--radius-md)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '2.75rem',
                    width: '100%'
                  }}
                >
                  <Icon style={{ marginLeft: 'var(--space-1)' }}>chat</Icon>
                  إرسال صورة التحويل عبر واتساب
                </a>
              </div>
            )}

            <a href="/collection" style={{ width: '100%', marginTop: 'var(--space-2)' }}>العودة للتسوق</a>
          </section>
        </div>
      ) : null}
    </div>
  )
}
