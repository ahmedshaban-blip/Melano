import { createSettingSaver } from './settingSaver.js'
import { upsertDashboardSetting } from '../services/dashboardService.js'

// Builds the six store-settings save handlers, each running its upsert step(s)
// then reporting success or a prefixed error through the shared flags.
export function buildSettingSavers(inputs, savingSetters, setDashboardError) {
  const {
    shippingFeeInput, codFeeInput, phoneInput, freeShippingThresholdInput,
    freeShippingActiveInput, walletNumberInput, instapayAddressInput, instapayPhoneInput,
  } = inputs
  const {
    setIsSavingFee, setIsSavingCodFee, setIsSavingPhone,
    setIsSavingThreshold, setIsSavingWallet, setIsSavingInstapay,
  } = savingSetters

  return {
    handleSaveShippingFee: createSettingSaver({
      steps: [() => upsertDashboardSetting('shipping_fee', shippingFeeInput)],
      successMessage: 'تم حفظ تكلفة الشحن بنجاح.',
      errorPrefix: 'تعذر حفظ تكلفة الشحن: ',
      setSaving: setIsSavingFee,
      setError: setDashboardError,
    }),
    handleSaveCodFee: createSettingSaver({
      steps: [() => upsertDashboardSetting('cod_fee', codFeeInput)],
      successMessage: 'تم حفظ رسوم الدفع عند الاستلام بنجاح.',
      errorPrefix: 'تعذر حفظ رسوم الدفع عند الاستلام: ',
      setSaving: setIsSavingCodFee,
      setError: setDashboardError,
    }),
    handleSavePhone: createSettingSaver({
      steps: [() => upsertDashboardSetting('customer_service_phone', phoneInput)],
      successMessage: 'تم حفظ رقم خدمة العملاء بنجاح.',
      errorPrefix: 'تعذر حفظ رقم خدمة العملاء: ',
      setSaving: setIsSavingPhone,
      setError: setDashboardError,
    }),
    handleSaveFreeShippingSettings: createSettingSaver({
      steps: [
        () => upsertDashboardSetting('free_shipping_active', freeShippingActiveInput),
        () => upsertDashboardSetting('free_shipping_threshold', freeShippingThresholdInput),
      ],
      successMessage: 'تم حفظ إعدادات الشحن المجاني بنجاح.',
      errorPrefix: 'تعذر حفظ إعدادات الشحن المجاني: ',
      setSaving: setIsSavingThreshold,
      setError: setDashboardError,
    }),
    handleSaveWalletNumber: createSettingSaver({
      steps: [() => upsertDashboardSetting('payment_wallet_number', walletNumberInput)],
      successMessage: 'تم حفظ أرقام المحافظ بنجاح.',
      errorPrefix: 'تعذر حفظ أرقام المحافظ: ',
      setSaving: setIsSavingWallet,
      setError: setDashboardError,
    }),
    handleSaveInstapay: createSettingSaver({
      steps: [
        () => upsertDashboardSetting('payment_instapay_address', instapayAddressInput),
        () => upsertDashboardSetting('payment_instapay_phone', instapayPhoneInput),
      ],
      successMessage: 'تم حفظ بيانات إنستا باي بنجاح.',
      errorPrefix: 'تعذر حفظ بيانات إنستا باي: ',
      setSaving: setIsSavingInstapay,
      setError: setDashboardError,
    }),
  }
}
