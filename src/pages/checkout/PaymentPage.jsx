import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useSeo } from '../../hooks/useSeo.js'
import { useCart } from '../../context/CartContext.jsx'
import { supabase } from '../../lib/supabaseClient.js'
import { productRow, productCardFromRow, formatCurrency } from '../../services/productService.js'
import { createStorefrontOrder } from '../../services/orderService.js'
import { fetchCodFee, fetchCustomerServicePhone, fetchWalletNumber, fetchInstaPayAddress, fetchInstaPayPhone } from '../../services/cartService.js'
import { MelanoLoader } from '../../components/common/MelanoLoader.jsx'

function getWhatsAppPhone(rawPhone) {
  const cleaned = (rawPhone || '').replace(/\s+/g, '')
  if (cleaned.startsWith('0')) {
    return '2' + cleaned
  }
  return cleaned
}

function formatPhoneDisplay(phone) {
  const cleaned = (phone || '').replace(/\s+/g, '')
  if (cleaned.length === 11 && cleaned.startsWith('0')) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 7)} ${cleaned.slice(7)}`
  }
  return phone
}

const paymentInstructions = [
  'قم بتحويل إجمالي مبلغ الطلب إلى رقم المحفظة الموضح أعلاه.',
  'التقط صورة واضحة لرسالة تأكيد المعاملة الناجحة.',
  'قم بارسال الصورة الخاصة بالتحويل عبر واتساب مع رقم الطلب.',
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

function OrderSummaryPanel({ activeItems, shippingFee, subtotal, total, codFee, paymentMethod, freeShippingThreshold }) {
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
          <dd style={shippingFee === 0 ? { color: '#065f46', fontWeight: 'bold' } : {}}>
            {shippingFee === 0 ? 'مجاني' : formatCurrency(shippingFee)}
          </dd>
        </div>
        {paymentMethod === 'cash' && codFee > 0 && (
          <div>
            <dt>رسوم الدفع عند الاستلام</dt>
            <dd>{formatCurrency(codFee)}</dd>
          </div>
        )}
        <div className="payment-totals__grand">
          <dt>الإجمالي</dt>
          <dd>{formatCurrency(total)}</dd>
        </div>
      </dl>
      {shippingFee === 0 && (
        <div className="payment-shipping-alert" style={{
          marginTop: '1.25rem',
          padding: '0.85rem 1rem',
          border: '1px solid rgba(210, 121, 175, 0.2)',
          borderRadius: '8px',
          background: 'rgba(231, 183, 213, 0.08)',
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'flex-start'
        }}>
          <span className="material-symbols-outlined" style={{
            color: 'var(--color-primary)',
            fontSize: '20px',
            marginTop: '2px'
          }}>
            workspace_premium
          </span>
          <div style={{ display: 'grid', gap: '0.25rem' }}>
            <strong style={{
              color: 'var(--color-primary)',
              fontSize: '0.85rem',
              fontWeight: '700'
            }}>
              تهانينا! لقد حصلت على شحن مجاني
            </strong>
            <p style={{
              margin: 0,
              fontSize: '0.75rem',
              color: 'var(--color-on-surface-variant)',
              lineHeight: '1.5'
            }}>
              طلبك مؤهل للحصول على توصيل مجاني بالكامل لأن إجمالي قيمة المنتجات تجاوز الحد الأدنى البالغ {formatCurrency(freeShippingThreshold)}.
            </p>
          </div>
        </div>
      )}
    </aside>
  )
}

const generateAddressId = () => `address-${Date.now()}`

export default function PaymentPage() {
  useSeo({
    title: 'إتمام عملية الشراء والدفع',
    noindex: true,
  })
  const [searchParams] = useSearchParams()
  const quickBuyId = searchParams.get('quick_buy')

  const { isLoadingSession, user } = useAuthSession()
  const { selectedItems, freeShippingThreshold, freeShippingActive, baseShippingFee } = useCart()
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)

  const [codFee, setCodFee] = useState(0)
  const [customerPhone, setCustomerPhone] = useState('01013857887')
  const [walletNumber, setWalletNumber] = useState('01013857887')
  const [instapayAddress, setInstapayAddress] = useState('')
  const [instapayPhone, setInstapayPhone] = useState('')

  const wallets = useMemo(() => {
    return (walletNumber || '').split(/[,،/;\n]+/).map(w => w.trim()).filter(Boolean)
  }, [walletNumber])

  const getTransferInstructions = () => {
    const hasWallets = wallets.length > 0
    const hasInstaPay = !!(instapayAddress || instapayPhone)

    if (hasWallets && hasInstaPay) {
      return 'أرسل عبر المحفظة كاش أو إنستا باي'
    }
    if (hasWallets) {
      return 'أرسل عبر المحفظة كاش'
    }
    if (hasInstaPay) {
      return 'أرسل عبر إنستا باي'
    }
    return 'برجاء إتمام التحويل باستخدام البيانات أعلاه'
  }

  useEffect(() => {
    fetchCodFee()
      .then((fee) => setCodFee(fee))
      .catch((err) => console.error('Failed to load COD fee:', err))

    fetchCustomerServicePhone()
      .then((phone) => setCustomerPhone(phone))
      .catch((err) => console.error('Failed to load phone number:', err))

    fetchWalletNumber()
      .then((num) => setWalletNumber(num))
      .catch((err) => console.error('Failed to load wallet number:', err))

    fetchInstaPayAddress()
      .then((addr) => setInstapayAddress(addr))
      .catch((err) => console.error('Failed to load InstaPay address:', err))

    fetchInstaPayPhone()
      .then((phone) => setInstapayPhone(phone))
      .catch((err) => console.error('Failed to load InstaPay phone number:', err))
  }, [])

  const [isLoadingProduct, setIsLoadingProduct] = useState(!!quickBuyId)
  const [quickBuyProduct, setQuickBuyProduct] = useState(null)

  // Multiple Addresses States
  const [addresses, setAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState(null)
  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [addressModalForm, setAddressModalForm] = useState({
    title: '',
    recipient: '',
    street: '',
    city: 'القاهرة',
    phone: '',
    isDefault: false
  })
  const [addressToDeleteId, setAddressToDeleteId] = useState(null)

  const [addressForm, setAddressForm] = useState(() => {
    const saved = localStorage.getItem('melano_guest_address')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        return {
          name: parsed.name || '',
          phone: parsed.phone || '',
          address: parsed.address || '',
        }
      } catch {
        // Ignore
      }
    }
    return {
      name: '',
      phone: '',
      address: '',
    }
  })
  const [isEditingAddress, setIsEditingAddress] = useState(() => {
    const saved = localStorage.getItem('melano_guest_address')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (parsed.address && parsed.phone && parsed.name) {
          return false
        }
      } catch {
        // Ignore
      }
    }
    return true
  })

  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // Load single product if in quick buy mode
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
            const rawAddress = data.address || ''
            let parsedAddresses = []
            if (rawAddress.trim().startsWith('[')) {
              try {
                parsedAddresses = JSON.parse(rawAddress)
              } catch (e) {
                console.error(e)
              }
            } else if (rawAddress && rawAddress !== '-') {
              // Legacy single address
              parsedAddresses = [
                {
                  id: 'default',
                  title: 'عنوان الشحن الافتراضي',
                  recipient: data.full_name || '',
                  street: rawAddress,
                  city: 'مصر',
                  phone: data.phone || '',
                  isDefault: true
                }
              ]
            }

            setAddresses(parsedAddresses)

            // Select default address if exists, otherwise first one
            const defaultAddress = parsedAddresses.find(a => a.isDefault) || parsedAddresses[0]
            if (defaultAddress) {
              setSelectedAddressId(defaultAddress.id)
              setAddressForm({
                name: defaultAddress.recipient,
                phone: defaultAddress.phone,
                address: `${defaultAddress.street}, ${defaultAddress.city}`,
              })
              setIsEditingAddress(false)
            } else {
              setAddressForm({
                name: data.full_name || '',
                phone: data.phone || '',
                address: '',
              })
              setIsEditingAddress(true)
            }
          }
        })
    }
  }, [isLoadingSession, user])

  // Address Handlers
  const handleSelectAddress = (address) => {
    setSelectedAddressId(address.id)
    setAddressForm({
      name: address.recipient,
      phone: address.phone,
      address: `${address.street}, ${address.city}`,
    })
    setIsEditingAddress(false)
  }

  const handleOpenAddAddress = () => {
    setEditingAddress(null)
    setAddressModalForm({
      title: '',
      recipient: user?.user_metadata?.full_name || addressForm.name || '',
      street: '',
      city: 'القاهرة',
      phone: addressForm.phone || '',
      isDefault: addresses.length === 0
    })
    setAddressModalOpen(true)
  }

  const handleOpenEditAddress = (address, e) => {
    e.stopPropagation()
    setEditingAddress(address)
    setAddressModalForm({
      title: address.title,
      recipient: address.recipient,
      street: address.street,
      city: address.city,
      phone: address.phone,
      isDefault: address.isDefault
    })
    setAddressModalOpen(true)
  }

  const handleSaveAddress = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!addressModalForm.recipient.trim() || !addressModalForm.street.trim() || !addressModalForm.phone.trim()) {
      setErrorMessage('يرجى ملء جميع الحقول المطلوبة للعنوان.')
      return
    }

    try {
      let updatedAddresses = [...addresses]
      let savedAddressId = ''

      if (editingAddress) {
        savedAddressId = editingAddress.id
        updatedAddresses = updatedAddresses.map(addr => {
          if (addr.id === editingAddress.id) {
            return {
              ...addr,
              title: addressModalForm.title.trim() || 'عنوان شحن',
              recipient: addressModalForm.recipient.trim(),
              street: addressModalForm.street.trim(),
              city: addressModalForm.city.trim(),
              phone: addressModalForm.phone.trim(),
              isDefault: addressModalForm.isDefault
            }
          }
          return addressModalForm.isDefault ? { ...addr, isDefault: false } : addr
        })
      } else {
        savedAddressId = generateAddressId()
        const newAddress = {
          id: savedAddressId,
          title: addressModalForm.title.trim() || 'عنوان شحن',
          recipient: addressModalForm.recipient.trim(),
          street: addressModalForm.street.trim(),
          city: addressModalForm.city.trim(),
          phone: addressModalForm.phone.trim(),
          isDefault: addressModalForm.isDefault
        }

        if (newAddress.isDefault) {
          updatedAddresses = updatedAddresses.map(addr => ({ ...addr, isDefault: false }))
        }
        updatedAddresses.push(newAddress)
      }

      if (updatedAddresses.length === 1) {
        updatedAddresses[0].isDefault = true
      }

      if (user) {
        await supabase
          .from('customers')
          .update({
            address: JSON.stringify(updatedAddresses)
          })
          .eq('id', user.id)
      }

      setAddresses(updatedAddresses)
      setAddressModalOpen(false)

      const savedAddressObj = updatedAddresses.find(a => a.id === savedAddressId)
      if (savedAddressObj) {
        handleSelectAddress(savedAddressObj)
      }
    } catch (err) {
      setErrorMessage(err.message || 'تعذر حفظ العنوان.')
    }
  }

  const handleDeleteAddress = (addressId, e) => {
    e.stopPropagation()
    setAddressToDeleteId(addressId)
  }

  const handleConfirmDeleteAddress = async () => {
    if (!addressToDeleteId) return
    setErrorMessage('')

    try {
      let updatedAddresses = addresses.filter(addr => addr.id !== addressToDeleteId)

      if (updatedAddresses.length > 0 && !updatedAddresses.some(addr => addr.isDefault)) {
        updatedAddresses[0].isDefault = true
      }

      if (user) {
        await supabase
          .from('customers')
          .update({
            address: updatedAddresses.length > 0 ? JSON.stringify(updatedAddresses) : '-'
          })
          .eq('id', user.id)
      }

      setAddresses(updatedAddresses)

      if (selectedAddressId === addressToDeleteId) {
        const nextDefault = updatedAddresses.find(a => a.isDefault) || updatedAddresses[0]
        if (nextDefault) {
          handleSelectAddress(nextDefault)
        } else {
          setSelectedAddressId(null)
          setAddressForm({ name: '', phone: '', address: '' })
          setIsEditingAddress(true)
        }
      }
      setAddressToDeleteId(null)
    } catch (err) {
      setErrorMessage(err.message || 'تعذر حذف العنوان.')
    }
  }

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

  const subtotal = useMemo(
    () => activeItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [activeItems],
  )

  const shippingFee = useMemo(() => {
    if (freeShippingActive && subtotal >= freeShippingThreshold) {
      return 0
    }
    return baseShippingFee
  }, [subtotal, freeShippingThreshold, freeShippingActive, baseShippingFee])

  const total = subtotal + shippingFee + (paymentMethod === 'cash' ? codFee : 0)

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

      // Update customer address in DB or LocalStorage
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
          <MelanoLoader message="جاري تحميل تفاصيل المنتج..." minHeight="30vh" />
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
                  <div className="payment-cash-note" style={{ display: 'grid', gap: 'var(--space-2)' }}>
                    <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start' }}>
                      <Icon>payments</Icon>
                      <p style={{ margin: 0 }}>ستقوم بدفع قيمة طلبك نقداً في لحظة التسليم. يرجى التأكد من توفر المبلغ المطلوب لتسهيل عملية الاستلام.</p>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start', borderTop: '1px solid var(--color-outline-variant)', paddingTop: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
                      <Icon style={{ color: 'var(--color-primary)' }}>info</Icon>
                      <p style={{ margin: 0, fontWeight: '600', color: 'var(--color-primary)' }}>
                        برجاء ارسال رسالة الي خدمة العملاء لتاكيد الطلب وارسال رقم الطلب. (يرجى الاحتفاظ برقم الطلب عند إتمامه لتأكيده).
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="payment-wallet-details">
                    <div className="payment-wallet-grid" style={{ display: 'grid', gap: 'var(--space-3)', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
                      {wallets.map((wallet, idx) => (
                        <div className="payment-wallet-box" key={wallet}>
                          <span>رقم محفظة كاش {wallets.length > 1 ? `#${idx + 1}` : ''}</span>
                          <div>
                            <button aria-label="نسخ رقم المحفظة" type="button" onClick={() => navigator.clipboard.writeText(wallet)}>
                              <Icon>content_copy</Icon>
                            </button>
                            <strong dir="ltr">{formatPhoneDisplay(wallet)}</strong>
                          </div>
                        </div>
                      ))}
                      {instapayAddress && (
                        <div className="payment-wallet-box">
                          <span>عنوان إنستا باي (IPA)</span>
                          <div>
                            <button aria-label="نسخ عنوان إنستا باي" type="button" onClick={() => navigator.clipboard.writeText(instapayAddress)}>
                              <Icon>content_copy</Icon>
                            </button>
                            <strong dir="ltr">{instapayAddress}</strong>
                          </div>
                        </div>
                      )}
                      {instapayPhone && (
                        <div className="payment-wallet-box">
                          <span>رقم هاتف إنستا باي</span>
                          <div>
                            <button aria-label="نسخ رقم إنستا باي" type="button" onClick={() => navigator.clipboard.writeText(instapayPhone)}>
                              <Icon>content_copy</Icon>
                            </button>
                            <strong dir="ltr">{formatPhoneDisplay(instapayPhone)}</strong>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="payment-wallet-box payment-wallet-box--soft" style={{ marginTop: 'var(--space-3)' }}>
                      <span>طريقة التحويل</span>
                      <strong>{getTransferInstructions()}</strong>
                      <small style={{ display: 'block', marginTop: 'var(--space-1)', fontWeight: 400, fontSize: '0.82rem', lineHeight: 1.5 }}>
                        يرجى أخذ لقطة شاشة من إيصال التحويل، حيث ستحتاج إلى إرسالها لخدمة العملاء مع رقم الطلب لتأكيد الدفع.
                      </small>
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

                    {/* <label className="payment-upload">
                      <input
                        accept="image/*,.pdf"
                        type="file"
                        onChange={(event) => setProofFileName(event.target.files?.[0]?.name ?? '')}
                      />
                      <Icon>{proofFileName ? 'task_alt' : 'cloud_upload'}</Icon>
                      <strong>{proofFileName ? 'تم إرفاق الملف' : 'تحميل صورة الدفع'}</strong>
                      <span>{proofFileName || 'JPEG, PNG أو PDF (بحد أقصى 5 ميجابايت)'}</span>
                    </label> */}

                    <a className="payment-whatsapp" href={`https://wa.me/${getWhatsAppPhone(customerPhone)}`}>
                      تأكيد عبر واتساب
                    </a>
                  </div>
                )}
              </section>
              <section className="payment-address" aria-labelledby="shipping-address-title">
                <h2 id="shipping-address-title">عنوان الشحن</h2>
                
                {user && (
                  <div className="checkout-addresses-block" style={{ marginBottom: 'var(--space-3)', display: 'grid', gap: 'var(--space-2)' }}>
                    <p style={{ fontWeight: '600', margin: 0 }}>اختر من عناوينك المسجلة:</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 'var(--space-2)' }}>
                      {addresses.map((address) => {
                        const isSelected = selectedAddressId === address.id
                        return (
                          <div 
                            key={address.id} 
                            onClick={() => handleSelectAddress(address)}
                            style={{
                              border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
                              borderRadius: 'var(--radius-md)',
                              padding: '1rem',
                              cursor: 'pointer',
                              background: isSelected ? 'rgba(212, 175, 55, 0.05)' : 'var(--color-surface)',
                              position: 'relative',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              gap: '0.5rem',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <input 
                                  type="radio" 
                                  name="selectedCheckoutAddress" 
                                  checked={isSelected}
                                  onChange={() => handleSelectAddress(address)}
                                  style={{ accentColor: 'var(--color-primary)', margin: 0 }}
                                />
                                <strong style={{ fontSize: '0.95rem' }}>{address.title}</strong>
                              </div>
                              <div style={{ display: 'flex', gap: '4px' }}>
                                <button 
                                  type="button"
                                  onClick={(e) => handleOpenEditAddress(address, e)} 
                                  style={{ background: 'transparent', border: 0, color: 'var(--color-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px' }}
                                  title="تعديل"
                                >
                                  <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>edit</span>
                                </button>
                                <button 
                                  type="button"
                                  onClick={(e) => handleDeleteAddress(address.id, e)} 
                                  style={{ background: 'transparent', border: 0, color: 'var(--color-error)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px' }}
                                  title="حذف"
                                >
                                  <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>delete</span>
                                </button>
                              </div>
                            </div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', lineHeight: 1.4 }}>
                              <p style={{ margin: 0, fontWeight: 'bold' }}>{address.recipient}</p>
                              <p style={{ margin: 0 }}>{address.street}, {address.city}</p>
                              <p style={{ margin: 0, direction: 'ltr', textAlign: 'right' }}>{address.phone}</p>
                            </div>
                          </div>
                        )
                      })}
                      
                      <button 
                        type="button" 
                        onClick={handleOpenAddAddress}
                        style={{
                          border: '1px dashed var(--color-primary)',
                          borderRadius: 'var(--radius-md)',
                          padding: '1rem',
                          cursor: 'pointer',
                          background: 'transparent',
                          color: 'var(--color-primary)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.25rem',
                          fontWeight: '600',
                          minHeight: '100px'
                        }}
                      >
                        <span className="material-symbols-outlined">add_location_alt</span>
                        <span>إضافة عنوان جديد</span>
                      </button>
                    </div>
                  </div>
                )}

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
                        <label htmlFor="shipping-phone">رقم الهاتف (الواتساب) *</label>
                        <input
                          type="tel"
                          id="shipping-phone"
                          value={addressForm.phone}
                          onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                          required
                          pattern="^01[0125][0-9]{8}$"
                          title="يرجى إدخال رقم هاتف محمول مصري صحيح مكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015"
                          style={{ direction: 'ltr', textAlign: 'right' }}
                          placeholder="مثال: 01012345678"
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

      {addressModalOpen && (
        <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="address-modal-title">
          <div className="order-details-modal__backdrop" onClick={() => setAddressModalOpen(false)} />
          <section className="order-details-modal__panel" style={{ maxWidth: '500px' }}>
            <header className="order-details-modal__header">
              <h2 id="address-modal-title">{editingAddress ? 'تعديل العنوان' : 'إضافة عنوان جديد'}</h2>
              <button className="order-details-modal__close" type="button" aria-label="إغلاق" onClick={() => setAddressModalOpen(false)}>×</button>
            </header>

            <form onSubmit={handleSaveAddress} className="order-details-modal__body" dir="rtl" style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-title" style={{ fontWeight: '600' }}>اسم العنوان (مثلاً: المنزل، العمل)</label>
                <input
                  type="text"
                  id="addr-title"
                  value={addressModalForm.title}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, title: e.target.value })}
                  placeholder="مثال: المنزل"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)'
                  }}
                />
              </div>

              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-recipient" style={{ fontWeight: '600' }}>اسم المستلم *</label>
                <input
                  type="text"
                  id="addr-recipient"
                  value={addressModalForm.recipient}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, recipient: e.target.value })}
                  required
                  placeholder="الاسم الكامل للمستلم"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)'
                  }}
                />
              </div>

              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-phone" style={{ fontWeight: '600' }}>رقم الهاتف (الواتساب) *</label>
                <input
                  type="tel"
                  id="addr-phone"
                  value={addressModalForm.phone}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, phone: e.target.value })}
                  required
                  pattern="^01[0125][0-9]{8}$"
                  title="يرجى إدخال رقم هاتف محمول مصري صحيح مكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015"
                  dir="ltr"
                  placeholder="مثال: 01012345678"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)',
                    textAlign: 'right'
                  }}
                />
              </div>

              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-street" style={{ fontWeight: '600' }}>العنوان بالتفصيل *</label>
                <input
                  type="text"
                  id="addr-street"
                  value={addressModalForm.street}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, street: e.target.value })}
                  required
                  placeholder="اسم الشارع، رقم المبنى، رقم الشقة"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)'
                  }}
                />
              </div>

              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-city" style={{ fontWeight: '600' }}>المحافظة / المدينة *</label>
                <input
                  type="text"
                  id="addr-city"
                  value={addressModalForm.city}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, city: e.target.value })}
                  required
                  placeholder="مثال: القاهرة"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)'
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'var(--space-1)' }}>
                <input
                  type="checkbox"
                  id="addr-default"
                  checked={addressModalForm.isDefault}
                  onChange={(e) => setAddressModalForm({ ...addressModalForm, isDefault: e.target.checked })}
                  disabled={editingAddress?.isDefault}
                  style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--color-primary)' }}
                />
                <label htmlFor="addr-default" style={{ userSelect: 'none', cursor: 'pointer' }}>تعيين كعنوان شحن افتراضي</label>
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                <button type="submit" className="button button--primary" style={{ flex: 1, minHeight: '48px' }}>
                  حفظ العنوان
                </button>
                <button type="button" className="button button--outline" onClick={() => setAddressModalOpen(false)} style={{ flex: 1, minHeight: '48px', border: '1px solid var(--color-outline)', background: 'transparent', color: 'var(--color-on-surface)' }}>
                  إلغاء
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {addressToDeleteId && (
        <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="delete-confirm-title">
          <div className="order-details-modal__backdrop" onClick={() => setAddressToDeleteId(null)} />
          <section className="order-details-modal__panel" style={{ maxWidth: '400px', padding: '2rem', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '3.5rem', color: '#ba1a1a', marginBottom: '1rem' }}>delete_forever</span>
            <h2 id="delete-confirm-title" style={{ fontSize: 'var(--font-size-headline-sm)', marginBottom: '0.75rem', fontFamily: 'var(--font-heading)' }}>حذف العنوان</h2>
            <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-body-md)', marginBottom: '2rem', lineHeight: 1.6 }}>
              هل أنتِ متأكدة من رغبتكِ في حذف هذا العنوان؟ لا يمكن التراجع عن هذا الإجراء بعد إتمامه.
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <button 
                onClick={handleConfirmDeleteAddress} 
                className="button button--primary" 
                style={{ flex: 1, minHeight: '48px', background: '#ba1a1a', borderColor: '#ba1a1a', color: '#ffffff' }}
              >
                نعم، احذف
              </button>
              <button 
                onClick={() => setAddressToDeleteId(null)} 
                className="button button--outline" 
                style={{ flex: 1, minHeight: '48px', border: '1px solid var(--color-outline)', background: 'transparent', color: 'var(--color-on-surface)' }}
              >
                إلغاء
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
