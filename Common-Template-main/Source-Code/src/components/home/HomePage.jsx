import {
  ScaleIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  ColumnsIcon,
  ReceiptIcon,
  BookOpenIcon,
  FileSearchIcon,
  CheckIcon,
  SparklesIcon,
  UserPlusIcon,
  LogInIcon,
  BarChartIcon,
  LandmarkIcon,
} from '../common/Icons';
import ApkDownloadBanner from '../common/ApkDownloadBanner';

export default function HomePage({
  onNavigate,
  onOpenScanner,
  totalProducts,
  totalTopics,
  recordCount,
}) {
  const features = [
    {
      id: 'compare',
      badge: 'Compare Before Buying',
      title: 'Purchase Comparison',
      Icon: ColumnsIcon,
      description:
        'Look past advertised discounts by comparing total payable costs, mandatory fees, warranty coverage, and legal fairness scores side by side.',
      bullets: [
        'Reveals hidden checkout and restocking fees',
        'Highlights best total cost & consumer fairness',
        'Flags binding arbitration and auto-renewal traps',
      ],
      cta: 'Compare Products',
      targetTab: 'compare',
    },
    {
      id: 'records',
      badge: 'Stay Organized',
      title: 'Purchase Records',
      Icon: ReceiptIcon,
      description:
        'Maintain a clean log of your purchases, seller details, invoice references, return-window deadlines, and warranty expiration timelines.',
      bullets: [
        'Track active warranties & return windows',
        'Keep seller and invoice references handy',
        'Saved automatically in your browser storage',
      ],
      cta: 'Open My Records',
      targetTab: 'records',
    },
    {
      id: 'awareness',
      badge: 'Know Your Rights',
      title: 'Consumer Legal Awareness',
      Icon: BookOpenIcon,
      description:
        'Understand your statutory warranty, refund, and dispute rights in plain English—and scan checkout fine print for risky clauses in seconds.',
      bullets: [
        'Plain-English guides on consumer protection',
        'Built-in Fine-Print Red Flag Scanner',
        '7-step Pre-Purchase Legal Readiness Checklist',
      ],
      cta: 'Explore Legal Awareness',
      targetTab: 'awareness',
    },
  ];

  return (
    <>
      <section className="hero" id="top">
        <div className="container hero-grid">
          <div>
            <div className="home-logo-lockup">
              <span className="home-logo-badge" aria-hidden="true">
                <ScaleIcon size={24} />
              </span>
              <div>
                <div className="home-logo-name">CompareBuy – Legal Awareness</div>
                <div className="home-logo-sub">Smart Shopping · Consumer Legal Clarity</div>
              </div>
            </div>

            <span className="hero-eyebrow">
              <ShieldCheckIcon size={15} />
              <span>Welcome to CompareBuy</span>
            </span>

            <h1>Welcome to CompareBuy – Legal Awareness</h1>
            <p className="hero-lead">
              CompareBuy helps everyday shoppers look beyond sticker prices by combining transparent
              purchase comparisons, organized purchase records, and practical consumer legal
              awareness—so you know the true cost and your legal rights before and after every
              purchase.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-accent btn-lg"
                onClick={() => onNavigate('compare')}
              >
                <span>Get Started</span>
                <ArrowRightIcon size={18} />
              </button>
              <button
                type="button"
                className="btn btn-hero-outline"
                onClick={() => onNavigate('dashboard')}
              >
                <BarChartIcon size={17} />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                className="btn btn-hero-outline"
                onClick={onOpenScanner}
              >
                <FileSearchIcon size={17} />
                <span>Scan Fine Print</span>
              </button>
              <button
                type="button"
                className="btn btn-hero-outline"
                onClick={() => onNavigate('add-purchase')}
              >
                <ReceiptIcon size={17} />
                <span>Add Purchase</span>
              </button>
              <button
                type="button"
                className="btn btn-hero-outline"
                onClick={() => onNavigate('resources')}
              >
                <LandmarkIcon size={17} />
                <span>Legal Resources</span>
              </button>
              <button
                type="button"
                className="btn btn-hero-outline"
                onClick={() => onNavigate('login')}
              >
                <LogInIcon size={17} />
                <span>Login</span>
              </button>
              <button
                type="button"
                className="btn btn-hero-outline"
                onClick={() => onNavigate('register')}
              >
                <UserPlusIcon size={17} />
                <span>Register</span>
              </button>
            </div>
          </div>

          <div className="hero-stats" aria-label="CompareBuy platform overview">
            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-value">{totalProducts}</div>
                <ColumnsIcon size={18} />
              </div>
              <div className="stat-label">Audited seller offers ready for side-by-side comparison</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-value">{recordCount}</div>
                <ReceiptIcon size={18} />
              </div>
              <div className="stat-label">Purchase records tracked with warranty timelines</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-value">{totalTopics}</div>
                <BookOpenIcon size={18} />
              </div>
              <div className="stat-label">Plain-English consumer legal awareness guides</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-value">100%</div>
                <SparklesIcon size={18} />
              </div>
              <div className="stat-label">Browser-based privacy with zero account required</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">
                <ShieldCheckIcon size={14} />
                <span>Core Capabilities</span>
              </div>
              <h2>Everything You Need for Safer, Smarter Purchases</h2>
              <p className="section-subtitle">
                Explore the three core pillars of CompareBuy – Legal Awareness to evaluate offers,
                protect your proof of purchase, and assert your rights as a consumer.
              </p>
            </div>
          </div>

          <div className="feature-grid">
            {features.map(({ id, badge, title, Icon, description, bullets, cta, targetTab }) => (
              <article key={id} className="card feature-card">
                <div>
                  <div className="feature-card-head">
                    <span className="feature-icon-wrap" aria-hidden="true">
                      <Icon size={22} />
                    </span>
                    <span className="category-chip">{badge}</span>
                  </div>

                  <h3 className="feature-title">{title}</h3>
                  <p className="feature-desc">{description}</p>

                  <ul className="feature-bullets">
                    {bullets.map((point) => (
                      <li key={point}>
                        <CheckIcon size={15} />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => onNavigate(targetTab)}
                  >
                    <span>{cta}</span>
                    <ArrowRightIcon size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <ApkDownloadBanner />
          </div>
        </div>
      </section>
    </>
  );
}
