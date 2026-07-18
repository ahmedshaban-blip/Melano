import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { useSeo } from '../../hooks/useSeo.js'

const brands = [
    {
        id: 'sheglam',
        collection: 'Trendy Makeup',
        name: 'شيجلام',
        description:
            'شيجلام يقدم مكياجاً عصرياً بألوان جريئة وتركيبات سهلة الاستخدام، مناسب للإطلالات اليومية واللمسات السريعة التي تمنحك مظهراً متجدداً بدون تعقيد.',
        imageUrl:
            'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=1200&auto=format&fit=crop',
        imageAlt: 'فرش ومنتجات مكياج عصرية بألوان ناعمة تناسب شيجلام',
    },
    {
        id: 'victorias-secret',
        collection: 'Body Mist & Fragrance',
        name: 'فيكتوريا سيكريت',
        description:
            'فيكتوريا سيكريت تضيف لمسة أنثوية مميزة من عطور الجسم والسبلاشات الناعمة، بروائح جذابة تناسب الاستخدام اليومي والمناسبات الخفيفة.',
        imageUrl:
            'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=1200&auto=format&fit=crop',
        imageAlt: 'زجاجات عطر وردية وأنثوية تناسب فيكتوريا سيكريت',
        reversed: true,
    },
    {
        id: 'bath-and-body',
        collection: 'Body Care',
        name: 'باث اند بودي',
        description:
            'باث اند بودي يقدم عناية يومية للجسم بروائح منعشة وقوام لطيف، من اللوشن إلى مستحضرات الترطيب التي تجعل روتين العناية أكثر دفئاً وراحة.',
        imageUrl:
            'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=1200&auto=format&fit=crop',
        imageAlt: 'منتجات عناية بالجسم وكريمات ترطيب على سطح هادئ تناسب باث اند بودي',
    },
    {
        id: 'loreal',
        collection: 'Beauty Essentials',
        name: 'لوريال',
        description:
            'لوريال تجمع بين العناية والمكياج وحلول الجمال العملية، لتمنحك منتجات موثوقة تناسب الروتين اليومي وتدعم مظهراً صحياً ومتوازناً.',
        imageUrl:
            'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?q=80&w=1200&auto=format&fit=crop',
        imageAlt: 'مستحضرات عناية وتجميل أنيقة على خلفية ناعمة تناسب لوريال',
        reversed: true,
    },
]

function BrandArticle({ brand }) {
    return (
        <article className={`brand-story ${brand.reversed ? 'brand-story--reversed' : ''}`}>
            <div className="brand-story__image-frame">
                <img src={brand.imageUrl} alt={brand.imageAlt} loading="lazy" />
            </div>
            <div className="brand-story__copy">
                <span>{brand.collection}</span>
                <h2>{brand.name}</h2>
                <p>{brand.description}</p>
                <Link to="/collection" className="brand-story__link">
                    عرض المجموعة
                    <span aria-hidden="true">←</span>
                </Link>
            </div>
        </article>
    )
}

function BrandMatcherQuiz() {
    const [step, setStep] = useState(1)
    const [answers, setAnswers] = useState({ interest: '', preference: '' })

    const handleInterest = (interestValue) => {
        setAnswers({ ...answers, interest: interestValue })
        setStep(2)
    }

    const handlePreference = (preferenceValue) => {
        setAnswers(prev => ({ ...prev, preference: preferenceValue }))
        setStep(3)
    }

    const resetQuiz = () => {
        setAnswers({ interest: '', preference: '' })
        setStep(1)
    }

    const getRecommendation = () => {
        const { interest, preference } = answers
        if (interest === 'makeup') {
            if (preference === 'bold') {
                return {
                    name: 'شيجلام',
                    title: 'شيجلام — Makeup & Trends',
                    desc: 'يناسبكِ أسلوب شيجلام الجريء والعملي! استكشفي عالم المكياج العصري وتجربة الصيحات الجديدة بسهولة تامة.',
                    link: '/collection?brand=شيجلام',
                    icon: 'auto_awesome',
                }
            } else {
                return {
                    name: 'لوريال',
                    title: 'لوريال — Premium & Trusted Care',
                    desc: 'منتجات لوريال الموثوقة هي رفيقكِ المثالي! احصلي على أفضل مستحضرات العناية والجمال المدعومة بالابتكار والعلم.',
                    link: '/collection?brand=لوريال',
                    icon: 'verified',
                }
            }
        } else if (interest === 'fragrance') {
            if (preference === 'sensual') {
                return {
                    name: 'فيكتوريا سيكريت',
                    title: 'فيكتوريا سيكريت — Fragrance & Glamour',
                    desc: 'روائح فيكتوريا سيكريت الساحرة تليق بكِ تماماً! تألقي بلمسة أنثوية مميزة وعطور جسم لا تُنسى.',
                    link: '/collection?brand=فيكتوريا سيكريت',
                    icon: 'favorite',
                }
            } else {
                return {
                    name: 'باث اند بودي',
                    title: 'باث اند بودي — Body Care & Freshness',
                    desc: 'روتين باث اند بودي للترطيب والنعومة هو الخيار الأمثل لكِ! دللي حواسك بروائح منعشة ومستحضرات ترطيب غنية.',
                    link: '/collection?brand=باث اند بودي',
                    icon: 'spa',
                }
            }
        } else {
            if (preference === 'luxurious') {
                return {
                    name: 'باث اند بودي',
                    title: 'باث اند بودي — Body Care & Freshness',
                    desc: 'روتين باث اند بودي للترطيب والنعومة هو الخيار الأمثل لكِ! دللي حواسك بروائح منعشة ومستحضرات ترطيب غنية.',
                    link: '/collection?brand=باث اند بودي',
                    icon: 'spa',
                }
            } else {
                return {
                    name: 'لوريال',
                    title: 'لوريال — Premium & Trusted Care',
                    desc: 'منتجات لوريال الموثوقة هي رفيقكِ المثالي! احصلي على أفضل مستحضرات العناية والجمال المدعومة بالابتكار والعلم.',
                    link: '/collection?brand=لوريال',
                    icon: 'verified',
                }
            }
        }
    }

    const recommendation = getRecommendation()

    return (
        <section className="brands-quiz-section" dir="rtl">
            <div className="brands-quiz-card">
                {step === 1 && (
                    <div className="quiz-step-content">
                        <span className="quiz-subtitle">✧ مستشار الجمال الذكي</span>
                        <h2>اعثري على علامتكِ المثالية</h2>
                        <p>أجيبي على سؤالين سريعين وسنقوم بترشيح العلامة التجارية الأنسب لروتين جمالكِ اليومي.</p>
                        
                        <div className="quiz-options">
                            <button onClick={() => handleInterest('makeup')} className="quiz-option-btn">
                                <span className="material-symbols-outlined option-icon">face</span>
                                <span className="option-title">المكياج ومستحضرات التجميل العصرية</span>
                                <span className="material-symbols-outlined option-arrow">chevron_left</span>
                            </button>
                            <button onClick={() => handleInterest('fragrance')} className="quiz-option-btn">
                                <span className="material-symbols-outlined option-icon">local_florist</span>
                                <span className="option-title">العطور والروائح المنعشة</span>
                                <span className="material-symbols-outlined option-arrow">chevron_left</span>
                            </button>
                            <button onClick={() => handleInterest('skincare')} className="quiz-option-btn">
                                <span className="material-symbols-outlined option-icon">wash</span>
                                <span className="option-title">الترطيب والعناية بالجسم والبشرة</span>
                                <span className="material-symbols-outlined option-arrow">chevron_left</span>
                            </button>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="quiz-step-content">
                        <button onClick={() => setStep(1)} className="quiz-back-btn" aria-label="رجوع للخطوة السابقة">
                            <span className="material-symbols-outlined">arrow_forward</span>
                            <span>الرجوع</span>
                        </button>
                        <span className="quiz-subtitle">✧ خطوة إضافية واحدة</span>
                        <h2>ما هو أسلوبكِ المفضل؟</h2>
                        <p>دعينا نحدد اللمسة النهائية التي تبحثين عنها في منتجاتكِ.</p>

                        <div className="quiz-options">
                            {answers.interest === 'makeup' && (
                                <>
                                    <button onClick={() => handlePreference('bold')} className="quiz-option-btn">
                                        <span className="material-symbols-outlined option-icon">palette</span>
                                        <span className="option-title">ألوان جريئة وتجربة صيحات جديدة وسريعة</span>
                                        <span className="material-symbols-outlined option-arrow">chevron_left</span>
                                    </button>
                                    <button onClick={() => handlePreference('balanced')} className="quiz-option-btn">
                                        <span className="material-symbols-outlined option-icon">check_circle</span>
                                        <span className="option-title">إطلالة يومية عملية تدعم المظهر الصحي</span>
                                        <span className="material-symbols-outlined option-arrow">chevron_left</span>
                                    </button>
                                </>
                            )}
                            {answers.interest === 'fragrance' && (
                                <>
                                    <button onClick={() => handlePreference('sensual')} className="quiz-option-btn">
                                        <span className="material-symbols-outlined option-icon">auto_stories</span>
                                        <span className="option-title">روائح أنثوية ساحرة وجذابة للمساء</span>
                                        <span className="material-symbols-outlined option-arrow">chevron_left</span>
                                    </button>
                                    <button onClick={() => handlePreference('fresh')} className="quiz-option-btn">
                                        <span className="material-symbols-outlined option-icon">filter_hdr</span>
                                        <span className="option-title">روائح منعشة وخفيفة للاستخدام اليومي</span>
                                        <span className="material-symbols-outlined option-arrow">chevron_left</span>
                                    </button>
                                </>
                            )}
                            {answers.interest === 'skincare' && (
                                <>
                                    <button onClick={() => handlePreference('luxurious')} className="quiz-option-btn">
                                        <span className="material-symbols-outlined option-icon">spa</span>
                                        <span className="option-title">ترطيب عميق بروائح دافئة تجعل العناية متعة</span>
                                        <span className="material-symbols-outlined option-arrow">chevron_left</span>
                                    </button>
                                    <button onClick={() => handlePreference('trusted')} className="quiz-option-btn">
                                        <span className="material-symbols-outlined option-icon">verified_user</span>
                                        <span className="option-title">عناية يومية متكاملة بمنتجات موثوقة وعلمية</span>
                                        <span className="material-symbols-outlined option-arrow">chevron_left</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="quiz-step-content quiz-result-content">
                        <div className="result-badge">
                            <span className="material-symbols-outlined">{recommendation.icon}</span>
                        </div>
                        <span className="quiz-subtitle">توصيتنا لكِ</span>
                        <h2>{recommendation.title}</h2>
                        <p>{recommendation.desc}</p>
                        
                        <div className="quiz-result-actions">
                            <Link to={recommendation.link} className="button button--primary" style={{ textDecoration: 'none' }}>
                                تسوقي {recommendation.name} الآن
                            </Link>
                            <button onClick={resetQuiz} className="button button--outline">
                                <span className="material-symbols-outlined" style={{ fontSize: '1.2rem', verticalAlign: 'middle', marginLeft: '0.35rem' }}>
                                    restart_alt
                                </span>
                                البدء من جديد
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    )
}

export default function BrandsPage() {
    useSeo({
        title: 'العلامات التجارية الفاخرة',
        description: 'تسوقي منتجات التجميل والعناية من أشهر الماركات العالمية والمحلية الفاخرة المتوفرة في متجر ميلانو.',
        canonicalUrl: 'https://melano.store/brands',
    })
    return (
        <StorefrontLayout>
            <main className="brands-page">
                <section className="brands-hero">
                    <img
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnZ2ZLYeMLaUjJxKxVRdQrKrtZBXSThScu_seT4LNp-cDWDAjaK_-vhiGbiLdla-jgIcOt5TI3ZSsO7LcFv-SYqgDPVMH6Q2EuMUCKQY5--LEjChSIBkUMPqOae5UtPdwWrsffp3RCL9txQgiflKsBJRQvEG7W7aQTXhTHY3WZxIEBcAhSnYkTU224riwGtNsnoNGrs-n7OwhXybo3gk1716pdiN56f4q63lJ-py8CyYE9DoOcTbnp9hlFl4j_vbsFXW5xxZOI9pc"
                        alt="ملمس مستحضرات تجميل فاخرة بدرجات بيج وذهبي"
                    />
                    <div className="brands-hero__content">
                        <h1>العلامات التجارية المختارة</h1>
                        <p>تشكيلة منتقاة من براندات الجمال والعناية الأكثر طلباً، من المكياج العصري إلى العطور والعناية اليومية بالجسم.</p>
                    </div>
                </section>
                <section className="brands-list app-container">
                    {brands.map((brand) => (
                        <BrandArticle brand={brand} key={brand.id} />
                    ))}
                </section>
                <BrandMatcherQuiz />
            </main>
        </StorefrontLayout>
    )
}

