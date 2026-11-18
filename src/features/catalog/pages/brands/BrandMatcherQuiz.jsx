import { useState } from 'react'
import { getBrandRecommendation } from './brandQuizRecommendations.js'
import { BrandQuizInterestStep } from './BrandQuizInterestStep.jsx'
import { BrandQuizPreferenceStep } from './BrandQuizPreferenceStep.jsx'
import { BrandQuizResult } from './BrandQuizResult.jsx'

export function BrandMatcherQuiz() {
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

    const recommendation = getBrandRecommendation(answers)

    return (
        <section className="brands-quiz-section" dir="rtl">
            <div className="brands-quiz-card">
                {step === 1 && <BrandQuizInterestStep onSelect={handleInterest} />}
                {step === 2 && (
                    <BrandQuizPreferenceStep
                        interest={answers.interest}
                        onSelect={handlePreference}
                        onBack={() => setStep(1)}
                    />
                )}
                {step === 3 && <BrandQuizResult recommendation={recommendation} onReset={resetQuiz} />}
            </div>
        </section>
    )
}
