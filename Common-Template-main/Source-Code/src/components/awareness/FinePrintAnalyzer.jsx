import { useState, useMemo } from 'react';
import { SAMPLE_CLAUSES } from '../../data/checklistData';
import { analyzeFinePrint } from '../../utils/analyzerHelpers';
import FairnessBadge from '../compare/FairnessBadge';
import { FileSearchIcon, ShieldCheckIcon, AlertTriangleIcon, RotateCcwIcon } from '../common/Icons';

export default function FinePrintAnalyzer() {
  const [clauseText, setClauseText] = useState(SAMPLE_CLAUSES[0].text);

  const analysis = useMemo(() => analyzeFinePrint(clauseText), [clauseText]);
  const wordCount = clauseText.trim() ? clauseText.trim().split(/\s+/).length : 0;

  const meterColor =
    analysis.score === null
      ? 'var(--color-border)'
      : analysis.score >= 80
        ? 'var(--color-safe)'
        : analysis.score >= 60
          ? 'var(--color-gold-bright)'
          : 'var(--color-danger)';

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <FileSearchIcon size={14} />
            <span>Instant Clause Scanner</span>
          </div>
          <h2>Fine-Print Red Flag Scanner</h2>
          <p className="section-subtitle">
            Paste checkout terms, return policies, or subscription clauses below to detect common
            consumer legal traps before you agree. Runs 100% locally in your browser.
          </p>
        </div>
      </div>

      <div className="analyzer-grid">
        <div className="card">
          <h3 style={{ marginBottom: '0.7rem' }}>1. Paste Terms or Load an Example</h3>
          <div className="sample-pills">
            {SAMPLE_CLAUSES.map((sample) => (
              <button
                key={sample.id}
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setClauseText(sample.text)}
              >
                {sample.label}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setClauseText('')}
            >
              <RotateCcwIcon size={14} />
              <span>Clear</span>
            </button>
          </div>

          <label htmlFor="fine-print-input" className="sr-only">
            Terms and conditions text to scan
          </label>
          <textarea
            id="fine-print-input"
            className="textarea"
            placeholder="Paste a return policy, warranty disclaimer, or subscription clause here..."
            value={clauseText}
            onChange={(event) => setClauseText(event.target.value)}
          />
          <div className="textarea-meta">
            <span>{wordCount} words</span>
            <span>{clauseText.length} characters</span>
          </div>
        </div>

        <div className="card">
          <div className="card-top" style={{ marginBottom: '0.85rem' }}>
            <h3 style={{ margin: 0 }}>2. Clause Risk Report</h3>
            {analysis.score !== null ? <FairnessBadge score={analysis.score} /> : null}
          </div>

          {analysis.score !== null ? (
            <div className="score-meter" aria-hidden="true">
              <div
                className="score-meter-fill"
                style={{ width: `${analysis.score}%`, backgroundColor: meterColor }}
              />
            </div>
          ) : null}

          {analysis.score === null ? (
            <p style={{ color: 'var(--color-ink-muted)', marginBottom: 0 }}>
              Enter or load policy text on the left to inspect potential legal red flags and positive
              consumer safeguards.
            </p>
          ) : (
            <div>
              {analysis.risks.length === 0 ? (
                <div className="finding-item good">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <ShieldCheckIcon size={17} />
                    <strong>No common red-flag patterns detected</strong>
                  </div>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.9rem' }}>
                    Always verify exact refund timelines, jurisdiction rules, and seller identity in
                    the full contract.
                  </p>
                </div>
              ) : (
                analysis.risks.map((risk) => (
                  <div
                    key={risk.id}
                    className={`finding-item ${risk.severity === 'medium' ? 'medium' : ''}`}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                        <AlertTriangleIcon size={15} />
                        <span>{risk.title}</span>
                      </strong>
                      <span
                        className={`badge ${
                          risk.severity === 'high' ? 'badge-danger' : 'badge-warn'
                        }`}
                      >
                        {risk.severity === 'high' ? 'High Risk' : 'Caution'}
                      </span>
                    </div>
                    <p style={{ margin: '0.4rem 0', fontSize: '0.89rem' }}>{risk.explanation}</p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.84rem',
                        color: 'var(--color-ink-secondary)',
                      }}
                    >
                      <strong>What to do:</strong> {risk.tip}
                    </p>
                  </div>
                ))
              )}

              {analysis.positives.map((signal) => (
                <div key={signal.id} className="finding-item good">
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <ShieldCheckIcon size={16} />
                    <span>Positive Safeguard: {signal.title}</span>
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
