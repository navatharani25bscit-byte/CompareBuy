import { COMPLAINT_GUIDANCE_PROBLEMS, LEGAL_DISCLAIMER } from '../../data/rightsData';
import {
  AlertTriangleIcon,
  FileTextIcon,
  CheckIcon,
  InfoIcon,
  ArrowRightIcon,
  LandmarkIcon,
} from '../common/Icons';

export default function ComplaintGuidance({ onOpenResources }) {
  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <FileTextIcon size={14} />
            <span>Step-by-Step Consumer Guidance</span>
          </div>
          <h2>Consumer Complaint Guidance</h2>
          <p className="section-subtitle">
            Learn how to handle common shopping problems—overcharging, defective goods, misleading
            advertisements, and incorrect billing—along with the documents you should preserve.
          </p>
        </div>

        {onOpenResources ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenResources}>
            <LandmarkIcon size={15} />
            <span>Official Legal Resources</span>
            <ArrowRightIcon size={14} />
          </button>
        ) : null}
      </div>

      <div className="guidance-grid">
        {COMPLAINT_GUIDANCE_PROBLEMS.map((problem) => (
          <article key={problem.id} className="card guidance-card">
            <div className="card-top">
              <span className="category-chip">{problem.category}</span>
              <span className="badge badge-warn">
                <AlertTriangleIcon size={13} />
                <span>Common Issue</span>
              </span>
            </div>

            <h3 style={{ marginTop: '0.85rem' }}>{problem.title}</h3>
            <p style={{ color: 'var(--color-ink-secondary)', fontSize: '0.92rem' }}>
              {problem.description}
            </p>

            <div className="guidance-columns">
              <div className="guidance-subbox">
                <h4>Possible Lawful Next Steps</h4>
                <ol className="guidance-steps-list">
                  {problem.lawfulSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="guidance-subbox guidance-docs-box">
                <h4>Required Documents to Keep</h4>
                <ul className="feature-bullets">
                  {problem.requiredDocuments.map((doc) => (
                    <li key={doc}>
                      <CheckIcon size={15} />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="disclaimer-banner" style={{ marginTop: '1.5rem' }}>
        <InfoIcon size={18} />
        <span>{LEGAL_DISCLAIMER}</span>
      </div>
    </section>
  );
}
