import { Link } from 'react-router-dom'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'
import { signupHeroImage } from './signupPageConstants.js'

export function SignUpVisual() {
    return (
        <section className="signup-visual" aria-label="عرض مستحضرات تجميل ميلانو الفاخرة">
            <OptimizedImage src={signupHeroImage} alt="عرض مستحضرات تجميل فاخرة بزجاجات مصل وغطاء ذهبي" width="1280" height="1600" widths={[640, 960, 1280, 1600]} sizes="(max-width: 899px) 0px, 50vw" loading="eager" fetchPriority="high" />
            <div className="signup-visual__overlay" />
            <Link className="signup-visual__logo" to="/">
                MELANO
            </Link>
            <div className="signup-visual__copy">
                <h1>أناقة خالدة.</h1>
                <p>انضم إلى العالم الحصري لـ MELANO واختبر ذروة الحرفية في عالم التجميل.</p>
            </div>
        </section>
    )
}
