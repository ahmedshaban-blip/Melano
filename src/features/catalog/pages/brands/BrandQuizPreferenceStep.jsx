import { QuizOptionButton } from './QuizOptionButton.jsx'

const PREFERENCE_OPTIONS = {
    makeup: [
        { value: 'bold', icon: 'palette', title: 'ألوان جريئة وتجربة صيحات جديدة وسريعة' },
        { value: 'balanced', icon: 'check_circle', title: 'إطلالة يومية عملية تدعم المظهر الصحي' },
    ],
    fragrance: [
        { value: 'sensual', icon: 'auto_stories', title: 'روائح أنثوية ساحرة وجذابة للمساء' },
        { value: 'fresh', icon: 'filter_hdr', title: 'روائح منعشة وخفيفة للاستخدام اليومي' },
    ],
    skincare: [
        { value: 'luxurious', icon: 'spa', title: 'ترطيب عميق بروائح دافئة تجعل العناية متعة' },
        { value: 'trusted', icon: 'verified_user', title: 'عناية يومية متكاملة بمنتجات موثوقة وعلمية' },
    ],
}

export function BrandQuizPreferenceStep({ interest, onSelect, onBack }) {
    const options = PREFERENCE_OPTIONS[interest] || []

    return (
        <div className="quiz-step-content">
            <button onClick={onBack} className="quiz-back-btn" aria-label="رجوع للخطوة السابقة">
                <span className="material-symbols-outlined">arrow_forward</span>
                <span>الرجوع</span>
            </button>
            <span className="quiz-subtitle">✧ خطوة إضافية واحدة</span>
            <h2>ما هو أسلوبكِ المفضل؟</h2>
            <p>دعينا نحدد اللمسة النهائية التي تبحثين عنها في منتجاتكِ.</p>

            <div className="quiz-options">
                {options.map((option) => (
                    <QuizOptionButton
                        key={option.value}
                        icon={option.icon}
                        title={option.title}
                        onClick={() => onSelect(option.value)}
                    />
                ))}
            </div>
        </div>
    )
}
