import { INDIA_CONSUMER_RIGHTS, LEGAL_DISCLAIMER } from '../../data/rightsData';
import {
  ShieldCheckIcon,
  CheckIcon,
  InfoIcon,
  ExternalLinkIcon,
  LandmarkIcon,
  FileTextIcon,
  ArrowRightIcon,
} from '../common/Icons';

export default function IndiaConsumerRights({ onOpenComplaints, onOpenResources }) {
  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <ShieldCheckIcon size={14} />
            <span>Consumer Protection Act, 2019 (India)</span>
          </div>
          <h2>Basic Consumer Rights in India</h2>
          <p className="section-subtitle">
            Under India’s Consumer Protection Act, 2019, every buyer is protected by six core
            consumer rights. Understanding these rights in simple language helps you spot unfair
            terms and demand fair treatment.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          {onOpenComplaints ? (
            <button type="button" className="btn btn-outline btn-sm" onClick={onOpenComplaints}>
              <FileTextIcon size={15} />
              <span>Complaint Procedures</span>
              <ArrowRightIcon size={14} />
            </button>
          ) : null}
          {onOpenResources ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenResources}>
              <LandmarkIcon size={15} />
              <span>All Legal Resources</span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="rights-india-grid">
        {INDIA_CONSUMER_RIGHTS.map((right) => (
          <article key={right.id} className="card right-india-card">
            <div>
              <div className="card-top">
                <span className="right-number-badge">Right {right.number}</span>
                <span className="category-chip">{right.actRef}</span>
              </div>

              <h3 style={{ marginTop: '0.85rem', fontSize: '1.16rem' }}>{right.title}</h3>
              <p style={{ color: 'var(--color-ink)', fontWeight: 500, fontSize: '0.94rem' }}>
                {right.simpleSummary}
              </p>

              <div className="action-box" style={{ marginBottom: '0.9rem' }}>
                <strong>Everyday Example:</strong> {right.everydayExample}
              </div>

              <ul className="feature-bullets">
                {right.whatToCheck.map((item) => (
                  <li key={item}>
                    <CheckIcon size={15} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      {/* Official Helpline & Act Quick Links */}
      <div className="card official-strip" style={{ marginTop: '1.5rem' }}>
        <div>
          <h3 style={{ marginBottom: '0.25rem' }}>Official Statutory &amp; Helpline Links</h3>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-ink-secondary)' }}>
            Access the National Consumer Helpline (Toll-Free <strong>1915</strong>) and the official
            text of the Consumer Protection Act, 2019 directly:
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <a
            href="https://consumerhelpline.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            <span>National Consumer Helpline</span>
            <ExternalLinkIcon size={14} />
          </a>
          <a
            href="https://www.indiacode.nic.in/handle/123456789/15256"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
          >
            <span>Consumer Protection Act, 2019</span>
            <ExternalLinkIcon size={14} />
          </a>
        </div>
      </div>

      <div className="disclaimer-banner" style={{ marginTop: '1rem' }}>
        <InfoIcon size={18} />
        <span>{LEGAL_DISCLAIMER}</span>
      </div>
    </section>
  );
}
