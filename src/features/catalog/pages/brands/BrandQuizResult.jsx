import { Link } from 'react-router-dom'

export function BrandQuizResult({ recommendation, onReset }) {
    return (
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
                <button onClick={onReset} className="button button--outline">
                    <span className="material-symbols-outlined" style={{ fontSize: '1.2rem', verticalAlign: 'middle', marginLeft: '0.35rem' }}>
                        restart_alt
                    </span>
                    البدء من جديد
                </button>
            </div>
        </div>
    )
}
