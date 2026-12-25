import { ScaleIcon } from '../common/Icons';

const FOOTER_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'add-purchase', label: 'Add Purchase' },
  { id: 'records', label: 'My Records' },
  { id: 'compare', label: 'Compare Products' },
  { id: 'wishlist', label: 'Wishlist' },
  { id: 'calculator', label: 'GST Calculator' },
  { id: 'awareness', label: 'Legal Awareness' },
  { id: 'complaint-draft', label: 'Complaint Draft' },
  { id: 'resources', label: 'Legal Resources' },
  { id: 'about', label: 'About Us' },
  { id: 'profile', label: 'Profile & Settings' },
  { id: 'login', label: 'Login' },
  { id: 'register', label: 'Register' },
];

export default function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="disclaimer-box">
          <div className="footer-brand">
            <ScaleIcon size={18} />
            <strong>CompareBuy – Legal Awareness</strong>
          </div>
          <p style={{ marginBottom: 0 }}>
            Educational Notice: Content, fairness scores, and clause scans on this site are provided
            for general consumer awareness and educational comparison only. They do not constitute
            formal legal advice. Consult a qualified legal aid clinic or consumer protection authority
            for jurisdiction-specific disputes.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}
        >
          {FOOTER_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              className="btn btn-hero-outline btn-sm"
              onClick={() => onNavigate(link.id)}
            >
              {link.label}
            </button>
          ))}
          <a
            href="/downloads/comparebuy-legal-awareness.apk"
            download="comparebuy-legal-awareness.apk"
            className="btn btn-accent btn-sm"
          >
            Download APK
          </a>
        </nav>
      </div>
    </footer>
  );
}
