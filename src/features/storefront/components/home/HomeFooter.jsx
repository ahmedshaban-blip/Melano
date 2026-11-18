import { Link } from 'react-router-dom'
import CopyrightNotice from '../../../../shared/ui/CopyrightNotice.jsx'
import { getWhatsAppPhone } from './whatsAppPhone.js'

export function HomeFooter({ customerPhone }) {
  return (
    <footer className="home-footer">
      <div className="home-footer__grid">
        <section>
          <h2>MELANO</h2>
          <p>نرتقي بالجمال والفخامة الحديثة.</p>
          <div className="home-socials">
            <a href="https://www.instagram.com/milanoaccessories1?igsh=cHYycWxjZWZ30Xpy" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-instagram"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
            </a>
            <a href="https://www.facebook.com/share/1CrKpjG7uF/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-facebook"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
            </a>
          </div>
        </section>
        <section>
          <h3>تسوق</h3>
          <Link to="/collection">العناية بالبشرة</Link>
          <Link to="/collection">المكياج</Link>
          <Link to="/collection">العطور</Link>
          <Link to="/collection">العناية بالجسم</Link>
        </section>
        <section>
          <h3>المساعدة</h3>
          <a href={`https://wa.me/${getWhatsAppPhone(customerPhone)}`} target="_blank" rel="noopener noreferrer">خدمة العملاء</a>
          <Link to="/terms">شروط الخدمة</Link>
          <Link to="/privacy-policy">سياسة الخصوصية</Link>
        </section>
        <section>
          <h3>اتصل بنا</h3>
          <p>المنيا - مركز مغاغة</p>
          <p>شارع معمل الشمس المتفرع من شارع الجمهورية او السلام بجوار المدرسة الانجيلية</p>
          {/* <p>contact@melanocosmetics.com</p> */}
          <p dir="ltr" style={{ textAlign: 'right' }}>{customerPhone}</p>
        </section>
      </div>
      <CopyrightNotice className="home-footer__copyright" />
    </footer>
  )
}
