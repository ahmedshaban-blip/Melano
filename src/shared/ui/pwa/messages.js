export const INSTALL_SUCCESS_MESSAGE = 'تم تثبيت التطبيق بنجاح'

export const MANUAL_INSTALL_HINT_MESSAGE =
  'إذا لم تظهر نافذة التثبيت، افتحي قائمة Chrome ثم اختاري تثبيت التطبيق أو Install app'

export const DEFAULT_BANNER_MESSAGE = 'تسوق أسرع وروتين جمال مخصص بلمسة واحدة'

export function getBannerMessage({ showInstallSuccess, showManualInstallHint }) {
  if (showInstallSuccess) return INSTALL_SUCCESS_MESSAGE
  if (showManualInstallHint) return MANUAL_INSTALL_HINT_MESSAGE
  return DEFAULT_BANNER_MESSAGE
}