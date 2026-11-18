export function QuizOptionButton({ icon, title, onClick }) {
    return (
        <button onClick={onClick} className="quiz-option-btn">
            <span className="material-symbols-outlined option-icon">{icon}</span>
            <span className="option-title">{title}</span>
            <span className="material-symbols-outlined option-arrow">chevron_left</span>
        </button>
    )
}
