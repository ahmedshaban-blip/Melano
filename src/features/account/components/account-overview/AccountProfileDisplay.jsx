import { formatCurrency } from '../../../catalog/index.js'

export function AccountProfileDisplay({ profile }) {
    return (
        <div className="account-info-display">
            <div className="account-info-item">
                <span>الاسم الكامل</span>
                <p>{profile.name}</p>
            </div>
            <div className="account-info-item">
                <span>البريد الإلكتروني</span>
                <p style={{ direction: 'ltr', textAlign: 'right' }}>{profile.email}</p>
            </div>
            <div className="account-info-item">
                <span>رقم الهاتف</span>
                <p style={{ direction: 'ltr', textAlign: 'right' }}>{profile.phone}</p>
            </div>
            <div className="account-info-item">
                <span>تاريخ الانضمام</span>
                <p>{profile.joined}</p>
            </div>
            <div className="account-info-item">
                <span>إجمالي الطلبات</span>
                <p>{profile.orders}</p>
            </div>
            <div className="account-info-item">
                <span>إجمالي المشتريات</span>
                <p>{formatCurrency(profile.spentRaw)}</p>
            </div>
        </div>
    )
}
