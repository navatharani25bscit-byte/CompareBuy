import { PRE_BUY_CHECKLIST } from '../../data/checklistData';
import { CheckSquareIcon, RotateCcwIcon, ShieldCheckIcon } from '../common/Icons';

export default function PreBuyChecklist({ checkedIds, onToggleItem, onReset }) {
  const completed = checkedIds.length;
  const total = PRE_BUY_CHECKLIST.length;
  const percent = Math.round((completed / total) * 100);

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <CheckSquareIcon size={14} />
            <span>Buyer Safeguards</span>
          </div>
          <h2>Pre-Purchase Legal Readiness Checklist</h2>
          <p className="section-subtitle">
            Complete these seven checks before clicking &ldquo;Place Order&rdquo;. Your progress is
            saved locally in your browser.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onReset}
          disabled={completed === 0}
        >
          <RotateCcwIcon size={14} />
          <span>Reset Checklist</span>
        </button>
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <strong>
            Readiness Score: {completed} of {total} verified ({percent}%)
          </strong>
          <span className={`badge ${percent === 100 ? 'badge-safe' : 'badge-warn'}`}>
            {percent === 100 ? (
              <>
                <ShieldCheckIcon size={14} />
                <span>Ready to Buy Safely</span>
              </>
            ) : (
              <span>Review Remaining Checks</span>
            )}
          </span>
        </div>

        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>

        <div>
          {PRE_BUY_CHECKLIST.map((item) => {
            const isChecked = checkedIds.includes(item.id);
            return (
              <label key={item.id} className={`checklist-item ${isChecked ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleItem(item.id)}
                />
                <div>
                  <div
                    style={{
                      display: 'flex',
                      gap: '0.5rem',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span className="category-chip">{item.category}</span>
                    <strong>{item.label}</strong>
                  </div>
                  <p
                    style={{
                      margin: '0.35rem 0 0',
                      fontSize: '0.88rem',
                      color: 'var(--color-ink-secondary)',
                    }}
                  >
                    {item.detail}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </section>
  );
}
