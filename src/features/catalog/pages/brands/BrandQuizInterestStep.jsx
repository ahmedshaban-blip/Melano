import { QuizOptionButton } from './QuizOptionButton.jsx'

const INTEREST_OPTIONS = [
    { value: 'makeup', icon: 'face', title: 'المكياج ومستحضرات التجميل العصرية' },
    { value: 'fragrance', icon: 'local_florist', title: 'العطور والروائح المنعشة' },
    { value: 'skincare', icon: 'wash', title: 'الترطيب والعناية بالجسم والبشرة' },
]

export function BrandQuizInterestStep({ onSelect }) {
    return (
        <div className="quiz-step-content">
            <span className="quiz-subtitle">✧ مستشار الجمال الذكي</span>
            <h2>اعثري على علامتكِ المثالية</h2>
            <p>أجيبي على سؤالين سريعين وسنقوم بترشيح العلامة التجارية الأنسب لروتين جمالكِ اليومي.</p>

            <div className="quiz-options">
                {INTEREST_OPTIONS.map((option) => (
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
