import { AccountSidebar } from '../AccountSidebar.jsx'
import { AccountContent } from './AccountContent.jsx'

export function AccountShell({
    activeSection,
    addressState,
    errorMessage,
    onLogout,
    onSectionChange,
    onSelectOrder,
    profileState,
}) {
    return (
        <section className="account-page app-container">
            {errorMessage ? (
                <p className="account-error-message" role="alert">{errorMessage}</p>
            ) : null}
            <div className="account-layout">
                <AccountSidebar
                    activeSection={activeSection}
                    onLogout={onLogout}
                    onSectionChange={onSectionChange}
                    profile={profileState.profile}
                />
                <AccountContent
                    activeSection={activeSection}
                    addressState={addressState}
                    onSectionChange={onSectionChange}
                    onSelectOrder={onSelectOrder}
                    profileState={profileState}
                />
            </div>
        </section>
    )
}
