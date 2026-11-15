export function AdminSettingsPanel({
  shippingFeeInput,
  setShippingFeeInput,
  isSavingFee,
  onSaveShippingFee,
  codFeeInput,
  setCodFeeInput,
  isSavingCodFee,
  onSaveCodFee,
  phoneInput,
  setPhoneInput,
  isSavingPhone,
  onSavePhone,
  freeShippingThresholdInput,
  setFreeShippingThresholdInput,
  freeShippingActiveInput,
  setFreeShippingActiveInput,
  isSavingThreshold,
  onSaveFreeShippingSettings,
  walletNumberInput,
  setWalletNumberInput,
  isSavingWallet,
  onSaveWalletNumber,
  instapayAddressInput,
  setInstapayAddressInput,
  instapayPhoneInput,
  setInstapayPhoneInput,
  isSavingInstapay,
  onSaveInstapay,
}) {
  return (
    <div className="admin-settings-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '24px' }}>
      {/* Shipping Fee Management Panel */}
      <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>مصاريف الشحن الافتراضية</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>تعديل تكلفة شحن الطلبات المطبقة في صفحة الدفع للعملاء.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            type="number"
            value={shippingFeeInput}
            onChange={(e) => setShippingFeeInput(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid var(--color-outline-variant)',
              borderRadius: 'var(--radius-md)',
              width: '100px',
              textAlign: 'center',
              fontWeight: 'bold',
              background: 'var(--color-surface-container-lowest)',
              color: 'var(--color-on-surface)'
            }}
          />
          <span style={{ fontSize: 'var(--font-size-body-md)' }}>ج.م.</span>
          <button
            onClick={onSaveShippingFee}
            disabled={isSavingFee}
            className="export-btn"
            style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
          >
            {isSavingFee ? 'جاري الحفظ...' : 'حفظ التعديل'}
          </button>
        </div>
      </section>

      {/* COD Fee Management Panel */}
      <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>رسوم الدفع عند الاستلام (COD)</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>تعديل الرسوم الإضافية المطبقة عند اختيار الدفع عند الاستلام.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            type="number"
            value={codFeeInput}
            onChange={(e) => setCodFeeInput(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid var(--color-outline-variant)',
              borderRadius: 'var(--radius-md)',
              width: '100px',
              textAlign: 'center',
              fontWeight: 'bold',
              background: 'var(--color-surface-container-lowest)',
              color: 'var(--color-on-surface)'
            }}
          />
          <span style={{ fontSize: 'var(--font-size-body-md)' }}>ج.م.</span>
          <button
            onClick={onSaveCodFee}
            disabled={isSavingCodFee}
            className="export-btn"
            style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
          >
            {isSavingCodFee ? 'جاري الحفظ...' : 'حفظ التعديل'}
          </button>
        </div>
      </section>

      {/* Customer Service Phone Management Panel */}
      <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>رقم خدمة العملاء (واتساب)</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>تعديل رقم واتساب خدمة العملاء المستخدم لتأكيد الطلبات والدفع.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            type="text"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid var(--color-outline-variant)',
              borderRadius: 'var(--radius-md)',
              width: '130px',
              textAlign: 'center',
              fontWeight: 'bold',
              background: 'var(--color-surface-container-lowest)',
              color: 'var(--color-on-surface)',
              direction: 'ltr'
            }}
          />
          <button
            onClick={onSavePhone}
            disabled={isSavingPhone}
            className="export-btn"
            style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
          >
            {isSavingPhone ? 'جاري الحفظ...' : 'حفظ التعديل'}
          </button>
        </div>
      </section>

      {/* Free Shipping Threshold Management Panel */}
      <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>الشحن المجاني</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>التحكم في تفعيل أو تعطيل الشحن المجاني، وتحديد الحد الأدنى المطلوب.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            value={freeShippingActiveInput}
            onChange={(e) => setFreeShippingActiveInput(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid var(--color-outline-variant)',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-surface-container-lowest)',
              color: 'var(--color-on-surface)',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            <option value="true">مفعّل</option>
            <option value="false">معطّل تماماً</option>
          </select>

          {freeShippingActiveInput === 'true' && (
            <>
              <input
                type="number"
                value={freeShippingThresholdInput}
                onChange={(e) => setFreeShippingThresholdInput(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '1px solid var(--color-outline-variant)',
                  borderRadius: 'var(--radius-md)',
                  width: '100px',
                  textAlign: 'center',
                  fontWeight: 'bold',
                  background: 'var(--color-surface-container-lowest)',
                  color: 'var(--color-on-surface)'
                }}
              />
              <span style={{ fontSize: 'var(--font-size-body-md)' }}>ج.م.</span>
            </>
          )}

          <button
            onClick={onSaveFreeShippingSettings}
            disabled={isSavingThreshold}
            className="export-btn"
            style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
          >
            {isSavingThreshold ? 'جاري الحفظ...' : 'حفظ التعديلات'}
          </button>
        </div>
      </section>

      {/* Wallet Number Management Panel */}
      <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>أرقام المحافظ الإلكترونية كاش</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>أدخل رقم محفظة واحد أو أكثر مفصولة بفاصلة (مثال: 01013857887, 01222222222).</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={walletNumberInput}
            onChange={(e) => setWalletNumberInput(e.target.value)}
            placeholder="01013857887, 01222222222"
            style={{
              padding: '8px 12px',
              border: '1px solid var(--color-outline-variant)',
              borderRadius: 'var(--radius-md)',
              width: '280px',
              textAlign: 'right',
              fontWeight: 'bold',
              background: 'var(--color-surface-container-lowest)',
              color: 'var(--color-on-surface)',
              direction: 'ltr'
            }}
          />
          <button
            onClick={onSaveWalletNumber}
            disabled={isSavingWallet}
            className="export-btn"
            style={{ minHeight: 'unset', padding: '8px 16px', margin: 0 }}
          >
            {isSavingWallet ? 'جاري الحفظ...' : 'حفظ التعديل'}
          </button>
        </div>
      </section>

      {/* InstaPay Management Panel */}
      <section className="luxury-dashboard-card" style={{ padding: '20px', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)', margin: 0 }}>بيانات إنستا باي (InstaPay)</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-on-surface-variant)', margin: '4px 0 0 0' }}>أدخل عنوان إنستا باي (IPA) أو رقم الهاتف المرتبط أو كليهما (اختياري).</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '10px', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>عنوان إنستا باي (IPA)</span>
            <input
              type="text"
              value={instapayAddressInput}
              onChange={(e) => setInstapayAddressInput(e.target.value)}
              placeholder="name@instapay"
              style={{
                padding: '8px 12px',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                width: '150px',
                textAlign: 'left',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)',
                direction: 'ltr'
              }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '10px', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>رقم هاتف إنستا باي</span>
            <input
              type="text"
              value={instapayPhoneInput}
              onChange={(e) => setInstapayPhoneInput(e.target.value)}
              placeholder="01013857887"
              style={{
                padding: '8px 12px',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                width: '120px',
                textAlign: 'center',
                background: 'var(--color-surface-container-lowest)',
                color: 'var(--color-on-surface)',
                direction: 'ltr'
              }}
            />
          </div>
          <button
            onClick={onSaveInstapay}
            disabled={isSavingInstapay}
            className="export-btn"
            style={{ minHeight: 'unset', padding: '8px 16px', margin: '14px 0 0 0' }}
          >
            {isSavingInstapay ? 'جاري الحفظ...' : 'حفظ التعديل'}
          </button>
        </div>
      </section>
    </div>
  )
}
