import { MelanoLoader } from '../../../../shared/ui/MelanoLoader.jsx'

export function AccountLoadingState() {
    return (
        <>
            <section className="account-page app-container">
                <MelanoLoader message="جاري تحميل بيانات الحساب..." minHeight="60vh" />
            </section>
        </>
    )
}
