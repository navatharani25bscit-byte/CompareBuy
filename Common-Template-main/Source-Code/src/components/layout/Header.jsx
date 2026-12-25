import { useState } from 'react';
import {
  HomeIcon,
  BarChartIcon,
  PlusCircleIcon,
  ReceiptIcon,
  ColumnsIcon,
  BookOpenIcon,
  LandmarkIcon,
  UsersIcon,
  UserPlusIcon,
  UserIcon,
  LogInIcon,
  LogOutIcon,
  ScaleIcon,
  MenuIcon,
  XIcon,
  HeartIcon,
  CalculatorIcon,
  FileTextIcon,
  TrendingUpIcon,
} from '../common/Icons';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', Icon: HomeIcon },
  { id: 'dashboard', label: 'Dashboard', Icon: BarChartIcon },
  { id: 'analytics', label: 'Analytics', Icon: TrendingUpIcon },
  { id: 'add-purchase', label: 'Add Purchase', Icon: PlusCircleIcon },
  { id: 'records', label: 'My Records', Icon: ReceiptIcon },
  { id: 'compare', label: 'Compare Products', Icon: ColumnsIcon },
  { id: 'wishlist', label: 'Wishlist', Icon: HeartIcon },
  { id: 'calculator', label: 'GST Calculator', Icon: CalculatorIcon },
  { id: 'awareness', label: 'Legal Awareness', Icon: BookOpenIcon },
  { id: 'complaint-draft', label: 'Complaint Draft', Icon: FileTextIcon },
  { id: 'resources', label: 'Legal Resources', Icon: LandmarkIcon },
  { id: 'about', label: 'About Us', Icon: UsersIcon },
  { id: 'profile', label: 'Profile & Settings', Icon: UserIcon },
];

export default function Header({
  activeTab,
  onSelectTab,
  compareCount,
  recordCount,
  currentUser,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleNavClick(id) {
    onSelectTab(id);
    setMobileMenuOpen(false);
  }

  const firstName = currentUser ? currentUser.name.split(/\s+/)[0] : '';

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="header-top-row">
          <a
            href="#top"
            className="brand"
            onClick={(event) => {
              event.preventDefault();
              handleNavClick('home');
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <ScaleIcon size={21} />
            </span>
            <div>
              <div className="brand-title">CompareBuy – Legal Awareness</div>
              <div className="brand-tagline">True Cost &amp; Consumer Rights Companion</div>
            </div>
          </a>

          <button
            type="button"
            className="btn btn-outline btn-sm mobile-menu-toggle"
            aria-expanded={mobileMenuOpen}
            aria-controls="primary-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <XIcon size={18} /> : <MenuIcon size={18} />}
            <span>Menu</span>
          </button>
        </div>

        <nav
          id="primary-navigation"
          className={`nav-tabs ${mobileMenuOpen ? 'open' : ''}`}
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-tab ${activeTab === id ? 'active' : ''}`}
              aria-current={activeTab === id ? 'page' : undefined}
              onClick={() => handleNavClick(id)}
            >
              <Icon size={15} />
              <span>{label}</span>
              {id === 'compare' && compareCount > 0 ? (
                <span className="count-pill" title={`${compareCount} selected to compare`}>
                  {compareCount}
                </span>
              ) : null}
              {id === 'records' && recordCount > 0 ? (
                <span className="count-pill count-pill-muted" title={`${recordCount} saved records`}>
                  {recordCount}
                </span>
              ) : null}
            </button>
          ))}

          {currentUser ? (
            <>
              <button
                type="button"
                className={`nav-tab nav-tab-register ${activeTab === 'profile' ? 'active' : ''}`}
                aria-current={activeTab === 'profile' ? 'page' : undefined}
                onClick={() => handleNavClick('profile')}
              >
                <UserIcon size={15} />
                <span>{firstName}</span>
              </button>
              <button
                type="button"
                className="nav-tab"
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
              >
                <LogOutIcon size={15} />
                <span>Log Out</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={`nav-tab ${activeTab === 'login' ? 'active' : ''}`}
                aria-current={activeTab === 'login' ? 'page' : undefined}
                onClick={() => handleNavClick('login')}
              >
                <LogInIcon size={15} />
                <span>Login</span>
              </button>
              <button
                type="button"
                className={`nav-tab nav-tab-register ${activeTab === 'register' ? 'active' : ''}`}
                aria-current={activeTab === 'register' ? 'page' : undefined}
                onClick={() => handleNavClick('register')}
              >
                <UserPlusIcon size={15} />
                <span>Register</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
