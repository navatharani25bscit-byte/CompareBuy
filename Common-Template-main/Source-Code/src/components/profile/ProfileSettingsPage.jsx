import { useEffect, useMemo, useState } from 'react';
import { PURCHASE_CATEGORIES } from '../../data/recordsData';
import { getPasswordStrength } from '../../utils/validationHelpers';
import {
  UserIcon,
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  ShieldCheckIcon,
  CheckIcon,
  AlertTriangleIcon,
  DatabaseIcon,
  RotateCcwIcon,
  ArrowRightIcon,
  BellIcon,
  LayoutGridIcon,
  CalendarIcon,
} from '../common/Icons';

const STARTUP_PAGES = [
  { id: 'home', label: 'Home' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'records', label: 'My Records' },
  { id: 'compare', label: 'Compare Products' },
  { id: 'wishlist', label: 'Wishlist' },
];

const REMINDER_DAYS = [0, 3, 7, 15, 30];

function getInitialProfile(profile, currentUser) {
  return {
    ...profile,
    fullName: (currentUser && currentUser.name) || profile.fullName || '',
    email: (currentUser && currentUser.email) || profile.email || '',
  };
}

function validateProfile(values, registeredUsers, currentUser) {
  const errors = {};
  const fullName = values.fullName.trim();
  const email = values.email.trim().toLowerCase();

  if (!fullName || fullName.length < 2) {
    errors.fullName = 'Enter your full name (at least 2 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  } else if (
    registeredUsers.some(
      (user) =>
        user.email.toLowerCase() === email &&
        (!currentUser ||
          (user.id !== currentUser.id && user.email.toLowerCase() !== currentUser.email.toLowerCase()))
    )
  ) {
    errors.email = 'This email is already linked to another registered account.';
  }
  if (values.phone.trim() && !/^[+\d][\d\s()-]{5,18}$/.test(values.phone.trim())) {
    errors.phone = 'Use 6-19 digits, with optional +, spaces, or dashes.';
  }
  return errors;
}

function validatePassword(values) {
  const errors = {};
  if (!values.currentPassword) errors.currentPassword = 'Enter your current password.';
  if (!values.newPassword) {
    errors.newPassword = 'Enter a new password.';
  } else {
    const checks = getPasswordStrength(values.newPassword).checks;
    if (!checks.minLength || !checks.hasUpper || !checks.hasLower || !checks.hasNumber) {
      errors.newPassword = 'Use 8+ characters with uppercase, lowercase, and a number.';
    }
  }
  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your new password.';
  else if (values.newPassword !== values.confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  return errors;
}

export default function ProfileSettingsPage({
  profile,
  settings,
  currentUser,
  registeredUsers,
  recordCount,
  wishlistCount,
  onSaveProfile,
  onChangePassword,
  onUpdateSettings,
  onResetSettings,
  onResetData,
  onNavigate,
}) {
  const [profileForm, setProfileForm] = useState(() => getInitialProfile(profile, currentUser));
  const [profileErrors, setProfileErrors] = useState({});
  const [profileMessage, setProfileMessage] = useState('');

  const [settingsForm, setSettingsForm] = useState(settings);
  const [settingsMessage, setSettingsMessage] = useState('');

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordMessage, setPasswordMessage] = useState('');
  const [showPasswords, setShowPasswords] = useState({ current: false, next: false, confirm: false });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    setProfileForm(getInitialProfile(profile, currentUser));
  }, [profile, currentUser]);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const strength = useMemo(() => getPasswordStrength(passwordForm.newPassword), [passwordForm.newPassword]);

  function updateProfileField(field, value) {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
    setProfileErrors((prev) => ({ ...prev, [field]: '' }));
    setProfileMessage('');
  }

  function handleProfileSubmit(event) {
    event.preventDefault();
    const errors = validateProfile(profileForm, registeredUsers, currentUser);
    setProfileErrors(errors);
    if (Object.keys(errors).length > 0) {
      setProfileMessage('');
      return;
    }

    onSaveProfile({
      ...profileForm,
      fullName: profileForm.fullName.trim(),
      email: profileForm.email.trim().toLowerCase(),
      phone: profileForm.phone.trim(),
      city: profileForm.city.trim(),
      state: profileForm.state.trim(),
      postalCode: profileForm.postalCode.trim(),
      preferredShop: profileForm.preferredShop.trim(),
      notes: profileForm.notes.trim(),
    });
    setProfileMessage(currentUser ? 'Profile saved and linked to your account.' : 'Guest profile saved on this device.');
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    const errors = validatePassword(passwordForm);
    setPasswordErrors(errors);
    if (Object.keys(errors).length > 0) {
      setPasswordMessage('');
      return;
    }

    setIsChangingPassword(true);
    try {
      const result = await onChangePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordMessage(result.message);
      if (result.ok) {
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch {
      setPasswordMessage('Password could not be updated. Please try again.');
    } finally {
      setIsChangingPassword(false);
    }
  }

  function updateSetting(field, value) {
    setSettingsForm((prev) => ({ ...prev, [field]: value }));
    setSettingsMessage('');
  }

  function handleSettingsSubmit(event) {
    event.preventDefault();
    onUpdateSettings(settingsForm);
    setSettingsMessage('Preferences saved and applied.');
  }

  function handleResetPreferences() {
    if (!window.confirm('Reset all profile preferences and application settings to defaults?')) return;
    onResetSettings();
    setSettingsMessage('Preferences reset to defaults.');
  }

  function handleResetData() {
    if (!window.confirm('Reset saved purchase records, budgets, wishlist, comparisons, and quiz score?')) return;
    onResetData();
    setSettingsMessage('Application data reset. Preferences were left unchanged.');
  }

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <UserIcon size={14} />
            <span>Profile &amp; Settings</span>
          </div>
          <h2>Manage Your CompareBuy Experience</h2>
          <p className="section-subtitle">
            Update personal details, choose app preferences, and control how CompareBuy stores and
            displays your local data.
          </p>
        </div>
        <span className="category-chip">
          <ShieldCheckIcon size={13} /> Local-first privacy
        </span>
      </div>

      <div className="settings-grid">
        <div className="settings-stack">
          <article className="card">
            <div className="card-top" style={{ marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0 }}>Personal Details</h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
                  {currentUser
                    ? `Linked to ${currentUser.email}`
                    : 'Guest details stay in this browser until you sign in'}
                </span>
              </div>
              <UserIcon size={20} />
            </div>

            {!currentUser ? (
              <div className="card-alert card-alert-warn" style={{ marginBottom: '1rem' }}>
                <span>
                  You are using a guest profile.{' '}
                  <button type="button" className="link-button" onClick={() => onNavigate('login')}>
                    Log in
                  </button>{' '}
                  or{' '}
                  <button type="button" className="link-button" onClick={() => onNavigate('register')}>
                    register
                  </button>{' '}
                  to link these details to an account.
                </span>
              </div>
            ) : null}

            {profileMessage ? (
              <div className="auth-alert auth-alert-success" role="status">
                <CheckIcon size={17} />
                <span>{profileMessage}</span>
              </div>
            ) : null}

            <form noValidate onSubmit={handleProfileSubmit} className="auth-form">
              <div className="form-group">
                <label className="field-label" htmlFor="profile-name">Full Name *</label>
                <div className="input-with-icon">
                  <span className="input-left-icon"><UserIcon size={16} /></span>
                  <input
                    id="profile-name"
                    className={`input ${profileErrors.fullName ? 'input-error' : ''}`}
                    value={profileForm.fullName}
                    onChange={(e) => updateProfileField('fullName', e.target.value)}
                    placeholder="Your full name"
                  />
                </div>
                {profileErrors.fullName ? <p className="field-error">{profileErrors.fullName}</p> : null}
              </div>

              <div className="form-group">
                <label className="field-label" htmlFor="profile-email">Email Address *</label>
                <div className="input-with-icon">
                  <span className="input-left-icon"><MailIcon size={16} /></span>
                  <input
                    id="profile-email"
                    type="email"
                    className={`input ${profileErrors.email ? 'input-error' : ''}`}
                    value={profileForm.email}
                    onChange={(e) => updateProfileField('email', e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                {currentUser ? (
                  <span style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
                    Changing this also updates your login email.
                  </span>
                ) : null}
                {profileErrors.email ? <p className="field-error">{profileErrors.email}</p> : null}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="field-label" htmlFor="profile-phone">Phone</label>
                  <input
                    id="profile-phone"
                    className={`input ${profileErrors.phone ? 'input-error' : ''}`}
                    value={profileForm.phone}
                    onChange={(e) => updateProfileField('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                  {profileErrors.phone ? <p className="field-error">{profileErrors.phone}</p> : null}
                </div>
                <div className="form-group">
                  <label className="field-label" htmlFor="profile-shop">Preferred Shop</label>
                  <input
                    id="profile-shop"
                    className="input"
                    value={profileForm.preferredShop}
                    onChange={(e) => updateProfileField('preferredShop', e.target.value)}
                    placeholder="Your usual store"
                  />
                </div>
              </div>

              <div className="form-row form-row-three">
                <div className="form-group">
                  <label className="field-label" htmlFor="profile-city">City</label>
                  <input
                    id="profile-city"
                    className="input"
                    value={profileForm.city}
                    onChange={(e) => updateProfileField('city', e.target.value)}
                    placeholder="City"
                  />
                </div>
                <div className="form-group">
                  <label className="field-label" htmlFor="profile-state">State</label>
                  <input
                    id="profile-state"
                    className="input"
                    value={profileForm.state}
                    onChange={(e) => updateProfileField('state', e.target.value)}
                    placeholder="State"
                  />
                </div>
                <div className="form-group">
                  <label className="field-label" htmlFor="profile-postal">Postal Code</label>
                  <input
                    id="profile-postal"
                    className="input"
                    value={profileForm.postalCode}
                    onChange={(e) => updateProfileField('postalCode', e.target.value)}
                    placeholder="PIN code"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="field-label" htmlFor="profile-notes">Notes</label>
                <textarea
                  id="profile-notes"
                  className="textarea"
                  rows={3}
                  value={profileForm.notes}
                  onChange={(e) => updateProfileField('notes', e.target.value)}
                  placeholder="Shopping preferences, warranty contact details, or other notes"
                />
              </div>

              <button type="submit" className="btn btn-primary btn-sm">
                <CheckIcon size={15} />
                <span>Save Profile</span>
              </button>
            </form>
          </article>

          {currentUser ? (
            <article className="card">
              <div className="card-top" style={{ marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ margin: 0 }}>Account Security</h3>
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
                    Password is hashed locally before storage
                  </span>
                </div>
                <LockIcon size={20} />
              </div>

              {passwordMessage ? (
                <div
                  className={`auth-alert ${passwordMessage.includes('successfully') ? 'auth-alert-success' : 'auth-alert-error'}`}
                  role="status"
                >
                  {passwordMessage.includes('successfully') ? <CheckIcon size={17} /> : <AlertTriangleIcon size={17} />}
                  <span>{passwordMessage}</span>
                </div>
              ) : null}

              <form noValidate onSubmit={handlePasswordSubmit} className="auth-form">
                <div className="form-group">
                  <label className="field-label" htmlFor="password-current">Current Password *</label>
                  <div className="input-with-icon">
                    <span className="input-left-icon"><LockIcon size={16} /></span>
                    <input
                      id="password-current"
                      type={showPasswords.current ? 'text' : 'password'}
                      className={`input input-has-toggle ${passwordErrors.currentPassword ? 'input-error' : ''}`}
                      value={passwordForm.currentPassword}
                      onChange={(e) => {
                        setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }));
                        setPasswordErrors((prev) => ({ ...prev, currentPassword: '' }));
                      }}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showPasswords.current ? 'Hide current password' : 'Show current password'}
                      onClick={() => setShowPasswords((prev) => ({ ...prev, current: !prev.current }))}
                    >
                      {showPasswords.current ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                    </button>
                  </div>
                  {passwordErrors.currentPassword ? <p className="field-error">{passwordErrors.currentPassword}</p> : null}
                </div>

                <div className="form-group">
                  <label className="field-label" htmlFor="password-new">New Password *</label>
                  <div className="input-with-icon">
                    <span className="input-left-icon"><LockIcon size={16} /></span>
                    <input
                      id="password-new"
                      type={showPasswords.next ? 'text' : 'password'}
                      className={`input input-has-toggle ${passwordErrors.newPassword ? 'input-error' : ''}`}
                      value={passwordForm.newPassword}
                      onChange={(e) => {
                        setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }));
                        setPasswordErrors((prev) => ({ ...prev, newPassword: '' }));
                      }}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showPasswords.next ? 'Hide new password' : 'Show new password'}
                      onClick={() => setShowPasswords((prev) => ({ ...prev, next: !prev.next }))}
                    >
                      {showPasswords.next ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                    </button>
                  </div>
                  <div className="strength-row">
                    <div className="score-meter" style={{ flex: 1, marginBottom: 0 }}>
                      <div className="score-meter-fill" style={{ width: `${strength.score}%` }} />
                    </div>
                    <span className="strength-label">{strength.label}</span>
                  </div>
                  {passwordErrors.newPassword ? <p className="field-error">{passwordErrors.newPassword}</p> : null}
                </div>

                <div className="form-group">
                  <label className="field-label" htmlFor="password-confirm">Confirm New Password *</label>
                  <div className="input-with-icon">
                    <span className="input-left-icon"><LockIcon size={16} /></span>
                    <input
                      id="password-confirm"
                      type={showPasswords.confirm ? 'text' : 'password'}
                      className={`input input-has-toggle ${passwordErrors.confirmPassword ? 'input-error' : ''}`}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => {
                        setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }));
                        setPasswordErrors((prev) => ({ ...prev, confirmPassword: '' }));
                      }}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      aria-label={showPasswords.confirm ? 'Hide confirmation' : 'Show confirmation'}
                      onClick={() => setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))}
                    >
                      {showPasswords.confirm ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                    </button>
                  </div>
                  {passwordErrors.confirmPassword ? <p className="field-error">{passwordErrors.confirmPassword}</p> : null}
                </div>

                <button type="submit" className="btn btn-outline btn-sm" disabled={isChangingPassword}>
                  <LockIcon size={15} />
                  <span>{isChangingPassword ? 'Updating...' : 'Change Password'}</span>
                </button>
              </form>
            </article>
          ) : null}
        </div>

        <div className="settings-stack">
          <article className="card">
            <div className="card-top" style={{ marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0 }}>Preferences</h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
                  Defaults applied across purchase and comparison tools
                </span>
              </div>
              <LayoutGridIcon size={20} />
            </div>

            {settingsMessage ? (
              <div className="auth-alert auth-alert-success" role="status">
                <CheckIcon size={17} />
                <span>{settingsMessage}</span>
              </div>
            ) : null}

            <form noValidate onSubmit={handleSettingsSubmit} className="auth-form">
              <div className="form-group">
                <label className="field-label" htmlFor="settings-startup">Startup Page</label>
                <select
                  id="settings-startup"
                  className="select"
                  value={settingsForm.startupTab}
                  onChange={(e) => updateSetting('startupTab', e.target.value)}
                >
                  {STARTUP_PAGES.map((page) => (
                    <option key={page.id} value={page.id}>{page.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="field-label" htmlFor="settings-category">Default Purchase Category</label>
                <select
                  id="settings-category"
                  className="select"
                  value={settingsForm.defaultCategory}
                  onChange={(e) => updateSetting('defaultCategory', e.target.value)}
                >
                  {PURCHASE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="field-label" htmlFor="settings-reminder">Warranty Reminder Lead Time</label>
                <select
                  id="settings-reminder"
                  className="select"
                  value={settingsForm.reminderLeadDays}
                  onChange={(e) => updateSetting('reminderLeadDays', Number(e.target.value))}
                >
                  {REMINDER_DAYS.map((days) => (
                    <option key={days} value={days}>
                      {days === 0 ? 'On the expiry date' : `${days} days before expiry`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="settings-toggle-list">
                <label className="settings-toggle-row">
                  <span>
                    <strong><BellIcon size={14} /> Expiry alerts</strong>
                    <small>Show warranty and return alerts on the dashboard</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={settingsForm.showExpiryAlerts}
                    onChange={(e) => updateSetting('showExpiryAlerts', e.target.checked)}
                  />
                </label>
                <label className="settings-toggle-row">
                  <span>
                    <strong><BellIcon size={14} /> Budget alerts</strong>
                    <small>Warn when monthly or category budgets reach 80%</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={settingsForm.showBudgetAlerts}
                    onChange={(e) => updateSetting('showBudgetAlerts', e.target.checked)}
                  />
                </label>
                <label className="settings-toggle-row">
                  <span>
                    <strong><LayoutGridIcon size={14} /> Compact layout</strong>
                    <small>Reduce section and card spacing</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={settingsForm.compactLayout}
                    onChange={(e) => updateSetting('compactLayout', e.target.checked)}
                  />
                </label>
                <label className="settings-toggle-row">
                  <span>
                    <strong><CalendarIcon size={14} /> Reduced motion</strong>
                    <small>Disable page transitions and smooth scrolling</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={settingsForm.reducedMotion}
                    onChange={(e) => updateSetting('reducedMotion', e.target.checked)}
                  />
                </label>
              </div>

              <div className="card-actions">
                <button type="submit" className="btn btn-primary btn-sm">
                  <CheckIcon size={15} />
                  <span>Save Preferences</span>
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleResetPreferences}>
                  <RotateCcwIcon size={15} />
                  <span>Reset Preferences</span>
                </button>
              </div>
            </form>
          </article>

          <article className="card">
            <div className="card-top" style={{ marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0 }}>Application Data</h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--color-ink-muted)' }}>
                  Stored locally in this browser, never uploaded
                </span>
              </div>
              <DatabaseIcon size={20} />
            </div>

            <div className="settings-summary-grid">
              <div><strong>{recordCount}</strong><span>Purchase records</span></div>
              <div><strong>{wishlistCount}</strong><span>Wishlist items</span></div>
              <div><strong>{registeredUsers.length}</strong><span>Registered accounts</span></div>
              <div><strong>{settings.reminderLeadDays}</strong><span>Reminder lead days</span></div>
            </div>

            <p style={{ fontSize: '0.86rem', color: 'var(--color-ink-secondary)' }}>
              Use the dashboard to export a JSON backup, import records, or download CSV and calendar
              reports. Password changes and profile details are stored with your local app data.
            </p>

            <div className="card-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('dashboard')}>
                <ArrowRightIcon size={15} />
                <span>Open Backup Tools</span>
              </button>
              <button type="button" className="btn btn-outline btn-sm btn-danger-outline" onClick={handleResetData}>
                <RotateCcwIcon size={15} />
                <span>Reset App Data</span>
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
