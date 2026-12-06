export default function QuestionCard({ question, number }) {
  const options = ["A", "B", "C", "D"];

  return (
    <article className="question-card">
      <div className="question-card__topline">
        <span className="question-number">Question {number}</span>
        <span className="answer-summary">
          Correct answer <strong>{question.correctAnswer}</strong>
        </span>
      </div>

      <h3 className="question-card__question">{question.question}</h3>

      <ul className="option-list">
        {options.map((option) => {
          const isCorrect = question.correctAnswer === option;

          return (
            <li
              className={`option-item${isCorrect ? " option-item--correct" : ""}`}
              key={option}
            >
              <span className="option-letter">{option}</span>
              <span className="option-text">{question[`option${option}`]}</span>
              {isCorrect && (
                <span className="correct-label" aria-label="Correct answer">
                  Correct
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </article>
  );
}
