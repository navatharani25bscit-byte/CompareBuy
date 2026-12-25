import { LEGAL_RESOURCES, LEGAL_DISCLAIMER } from '../../data/rightsData';
import {
  LandmarkIcon,
  ExternalLinkIcon,
  CheckIcon,
  InfoIcon,
  ShieldCheckIcon,
} from '../common/Icons';

export default function LegalResourcesPage() {
  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <LandmarkIcon size={14} />
            <span>Official Government &amp; Statutory Links</span>
          </div>
          <h2>Official Indian Consumer Legal Resources</h2>
          <p className="section-subtitle">
            Verified official portals for the National Consumer Helpline, the Consumer Protection
            Act, 2019, and online consumer complaint filing services in India. All external links
            open in a new browser tab.
          </p>
        </div>
      </div>

      <div className="card-grid">
        {LEGAL_RESOURCES.map((resource) => (
          <article key={resource.id} className="card product-card">
            <div>
              <div className="card-top">
                <span className="category-chip">{resource.badge}</span>
                <span className="badge badge-safe">
                  <ShieldCheckIcon size={13} />
                  <span>Official Portal</span>
                </span>
              </div>

              <h3 style={{ marginTop: '0.85rem', marginBottom: '0.2rem' }}>{resource.title}</h3>
              <p className="seller-line">{resource.organization}</p>

              <p style={{ color: 'var(--color-ink-secondary)', fontSize: '0.92rem' }}>
                {resource.description}
              </p>

              <ul className="feature-bullets" style={{ marginBottom: '0.5rem' }}>
                {resource.highlights.map((item) => (
                  <li key={item}>
                    <CheckIcon size={15} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ paddingTop: '0.65rem', borderTop: '1px solid var(--color-border)' }}>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                <span>Visit Official Portal</span>
                <ExternalLinkIcon size={16} />
              </a>
              <div
                style={{
                  marginTop: '0.4rem',
                  fontSize: '0.76rem',
                  color: 'var(--color-ink-muted)',
                  wordBreak: 'break-all',
                  textAlign: 'center',
                }}
              >
                {resource.url}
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
