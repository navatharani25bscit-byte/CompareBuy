import { useMemo, useState } from 'react';
import { QUIZ_QUESTIONS } from '../../data/quizData';
import { AwardIcon, CheckIcon, RotateCcwIcon, AlertTriangleIcon, BookOpenIcon } from '../common/Icons';

export default function ConsumerQuiz({ bestScore, onSaveBestScore }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const score = useMemo(() => QUIZ_QUESTIONS.reduce((sum, q) => sum + (answers[q.id] === q.answer ? 1 : 0), 0), [answers]);
  const total = QUIZ_QUESTIONS.length;
  const pct = Math.round((score / total) * 100);

  function choose(qid, idx) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qid]: idx }));
  }

  function submit() {
    if (Object.keys(answers).length < total) return;
    setSubmitted(true);
    if (score > (Number(bestScore) || 0)) onSaveBestScore(score);
  }

  function reset() {
    setAnswers({});
    setSubmitted(false);
  }

  const badge = pct === 100
    ? { label: 'Consumer Champion', variant: 'safe' }
    : pct >= 67
      ? { label: 'Smart Shopper', variant: 'safe' }
      : pct >= 34
        ? { label: 'Getting There', variant: 'warn' }
        : { label: 'Needs Review', variant: 'danger' };

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow"><AwardIcon size={14} /><span>Learn &amp; Test</span></div>
          <h2>Consumer Awareness Quiz</h2>
          <p className="section-subtitle">Test your knowledge of Indian consumer rights, billing, and safe shopping. Your best score is saved locally on this device.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="category-chip">Best Score: {Number(bestScore) || 0}/{total}</span>
          {submitted ? <span className={`badge badge-${badge.variant}`}>{badge.label}: {score}/{total} ({pct}%)</span> : null}
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div><strong>Progress:</strong> {Object.keys(answers).length}/{total} answered</div>
          <div className="chart-bar-track" style={{ maxWidth: 320, flex: 1 }} aria-hidden="true">
            <div className="chart-bar-fill" style={{ width: `${(Object.keys(answers).length / total) * 100}%` }} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {QUIZ_QUESTIONS.map((q, qi) => {
          const chosen = answers[q.id];
          const isCorrect = submitted && chosen === q.answer;
          const isWrong = submitted && chosen != null && chosen !== q.answer;
          return (
            <article key={q.id} className="card" style={{ borderColor: isCorrect ? 'var(--color-safe-border)' : isWrong ? 'var(--color-danger-border)' : undefined }}>
              <h3 style={{ marginTop: 0, fontSize: '1rem' }}>{qi + 1}. {q.question}</h3>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                {q.options.map((opt, idx) => {
                  const isChosen = chosen === idx;
                  const isAnswer = q.answer === idx;
                  let bg = 'var(--color-surface)';
                  let border = 'var(--color-border)';
                  if (submitted && isAnswer) { bg = 'var(--color-safe-soft)'; border = 'var(--color-safe-border)'; }
                  else if (submitted && isChosen && !isAnswer) { bg = 'var(--color-danger-soft)'; border = 'var(--color-danger-border)'; }
                  else if (isChosen) { bg = 'var(--color-brand-soft)'; border = '#93c5fd'; }
                  return (
                    <button key={opt} type="button" onClick={() => choose(q.id, idx)} className="btn" style={{ justifyContent: 'flex-start', textAlign: 'left', background: bg, border: `1px solid ${border}`, color: 'var(--color-ink)', fontWeight: isChosen ? 700 : 500 }}>
                      <span style={{ width: 22, height: 22, borderRadius: 999, border: '1px solid var(--color-border-strong)', display: 'inline-grid', placeItems: 'center', fontSize: '0.72rem', marginRight: '0.5rem', background: isChosen ? '#fff' : 'transparent' }}>{String.fromCharCode(65 + idx)}</span>
                      <span style={{ flex: 1 }}>{opt}</span>
                      {submitted && isAnswer ? <CheckIcon size={16} /> : null}
                      {submitted && isChosen && !isAnswer ? <AlertTriangleIcon size={16} /> : null}
                    </button>
                  );
                })}
              </div>
              {submitted ? <div className="action-box" style={{ marginTop: '0.8rem', marginBottom: 0 }}><strong>Explanation:</strong> {q.explanation}</div> : null}
            </article>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.25rem', alignItems: 'center' }}>
        {!submitted ? (
          <button type="button" className="btn btn-primary" onClick={submit} disabled={Object.keys(answers).length < total}><CheckIcon size={16} /><span>Submit Quiz</span></button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={reset}><RotateCcwIcon size={16} /><span>Retake Quiz</span></button>
        )}
        {submitted ? <span style={{ color: 'var(--color-ink-secondary)', fontSize: '0.9rem' }}>You scored <strong>{score}/{total}</strong>. {score === total ? 'Perfect! You know your consumer rights well.' : 'Review the explanations above and try again.'}</span> : <span style={{ color: 'var(--color-ink-muted)', fontSize: '0.86rem' }}>Answer all questions to submit.</span>}
      </div>

      <div className="disclaimer-banner" style={{ marginTop: '1rem' }}><BookOpenIcon size={16} /><span>Quiz content is for consumer awareness education only and is based on general Consumer Protection Act, 2019 principles.</span></div>
    </section>
  );
}
