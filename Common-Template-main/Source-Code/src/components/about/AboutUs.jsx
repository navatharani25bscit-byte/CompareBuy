import {
  UsersIcon,
  ScaleIcon,
  ShieldCheckIcon,
  ColumnsIcon,
  ReceiptIcon,
  BookOpenIcon,
  ArrowRightIcon,
  CheckIcon,
  BarChartIcon,
  LandmarkIcon,
} from '../common/Icons';
import ApkDownloadBanner from '../common/ApkDownloadBanner';

export default function AboutUs({ onNavigate }) {
  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <UsersIcon size={14} />
            <span>About CompareBuy</span>
          </div>
          <h2>About CompareBuy – Legal Awareness</h2>
          <p className="section-subtitle">
            We believe every shopper deserves transparent pricing and clear, accessible knowledge of
            their consumer rights—without needing a law degree to read checkout terms.
          </p>
        </div>
      </div>

      <div className="about-grid">
        <article className="card">
          <div className="feature-card-head">
            <span className="feature-icon-wrap" aria-hidden="true">
              <ScaleIcon size={22} />
            </span>
            <span className="category-chip">Our Mission</span>
          </div>
          <h3>Fairness Beyond the Sticker Price</h3>
          <p style={{ color: 'var(--color-ink-secondary)' }}>
            Modern online shopping often hides true costs behind drip-pricing fees, short seller
            warranties, high restocking deductions, and hard-to-cancel subscriptions. CompareBuy –
            Legal Awareness brings cost comparison, purchase record-keeping, and consumer legal
            literacy together in one straightforward web application.
          </p>
          <ul className="feature-bullets">
            <li>
              <CheckIcon size={15} />
              <span>Expose mandatory fees before you reach the payment button</span>
            </li>
            <li>
              <CheckIcon size={15} />
              <span>Keep invoices and warranty deadlines organized in My Records</span>
            </li>
            <li>
              <CheckIcon size={15} />
              <span>Translate complex legal clauses into practical action steps</span>
            </li>
          </ul>
        </article>

        <article className="card">
          <div className="feature-card-head">
            <span className="feature-icon-wrap" aria-hidden="true">
              <ShieldCheckIcon size={22} />
            </span>
            <span className="category-chip">Privacy &amp; Ethics</span>
          </div>
          <h3>Privacy-First &amp; Educational</h3>
          <p style={{ color: 'var(--color-ink-secondary)' }}>
            CompareBuy runs entirely in your browser. Your purchase records, saved guides,
            checklist progress, and scanned terms remain on your own device via local browser
            storage—no accounts, ads, or third-party tracking.
          </p>
          <div className="action-box" style={{ marginTop: '0.75rem' }}>
            <strong>Educational Disclaimer:</strong> Fairness scores, policy scans, and rights
            summaries are educational resources for consumer awareness and do not constitute formal
            legal advice.
          </div>
        </article>
      </div>

      <div className="card" style={{ marginTop: '1.35rem' }}>
        <h3>Explore Our Core Sections</h3>
        <p style={{ color: 'var(--color-ink-secondary)', marginBottom: '1rem' }}>
          Jump directly to any tool in CompareBuy – Legal Awareness:
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('dashboard')}
          >
            <BarChartIcon size={16} />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNavigate('compare')}
          >
            <ColumnsIcon size={16} />
            <span>Compare Products</span>
            <ArrowRightIcon size={15} />
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNavigate('add-purchase')}
          >
            <span>Add Purchase</span>
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNavigate('records')}
          >
            <ReceiptIcon size={16} />
            <span>My Records</span>
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNavigate('awareness')}
          >
            <BookOpenIcon size={16} />
            <span>Legal Awareness</span>
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNavigate('resources')}
          >
            <LandmarkIcon size={16} />
            <span>Legal Resources</span>
          </button>
        </div>
      </div>

      <div style={{ marginTop: '1.35rem' }}>
        <ApkDownloadBanner />
      </div>
    </section>
  );
}
