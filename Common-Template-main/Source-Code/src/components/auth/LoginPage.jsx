import { useState, useMemo, useEffect } from 'react';
import { hashPassword, validateLogin } from '../../utils/validationHelpers';
import {
  LogInIcon,
  LogOutIcon,
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  CheckIcon,
  ArrowRightIcon,
  ScaleIcon,
  UserPlusIcon,
} from '../common/Icons';

export default function LoginPage({
  prefilledEmail = '',
  registeredUsers,
  currentUser,
  onLoginSuccess,
  onLogout,
  onNavigate,
  onGoToRegister,
}) {
  const [values, setValues] = useState({
    email: prefilledEmail,
    password: '',
  });
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [missingAccountEmail, setMissingAccountEmail] = useState('');
  const [loginSuccessUser, setLoginSuccessUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (prefilledEmail) {
      setValues((prev) => ({ ...prev, email: prefilledEmail }));
      setAuthError('');
      setMissingAccountEmail('');
    }
  }, [prefilledEmail]);

  const errors = useMemo(() => validateLogin(values), [values]);

  function handleChange(field, nextValue) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (authError) setAuthError('');
    if (missingAccountEmail) setMissingAccountEmail('');
    if (loginSuccessUser) setLoginSuccessUser(null);
  }

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function shouldShowError(field) {
    return (touched[field] || submittedOnce) && Boolean(errors[field]);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmittedOnce(true);
    setTouched({ email: true, password: true });
    setAuthError('');
    setMissingAccountEmail('');

    if (Object.keys(errors).length > 0) {
      setAuthError('Please enter a valid email address and password.');
      return;
    }

    const normalizedEmail = values.email.trim().toLowerCase();
    const matchedUser = registeredUsers.find(
      (user) => user.email.toLowerCase() === normalizedEmail
    );

    if (!matchedUser) {
      setAuthError(`No registered account found for ${normalizedEmail}.`);
      setMissingAccountEmail(normalizedEmail);
      return;
    }

    setIsSubmitting(true);
    try {
      const enteredHash = await hashPassword(values.password);
      if (matchedUser.passwordHash && matchedUser.passwordHash !== enteredHash) {
        setAuthError('Incorrect password. Please try again.');
        return;
      }

      onLoginSuccess(matchedUser);
      setLoginSuccessUser(matchedUser);
      setValues({ email: matchedUser.email, password: '' });
      setTouched({});
      setSubmittedOnce(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <LogInIcon size={14} />
            <span>Member Sign In</span>
          </div>
          <h2>Log In to CompareBuy</h2>
          <p className="section-subtitle">
            Sign in with your registered email and password to access your saved purchase records,
            comparison lists, and legal awareness bookmarks.
          </p>
        </div>
      </div>

      <div className="auth-grid">
        <div className="card auth-card">
          <div className="auth-card-brand">
            <span className="brand-mark" aria-hidden="true">
              <ScaleIcon size={20} />
            </span>
            <div>
              <h3 style={{ margin: 0 }}>Account Login</h3>
              <span style={{ fontSize: '0.84rem', color: 'var(--color-ink-muted)' }}>
                CompareBuy – Legal Awareness
              </span>
            </div>
          </div>

          {loginSuccessUser || currentUser ? (
            <div className="auth-alert auth-alert-success" role="status">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', width: '100%' }}>
                <ShieldCheckIcon size={20} />
                <div style={{ flex: 1 }}>
                  <strong>
                    Signed in as {(loginSuccessUser || currentUser).name}
                  </strong>
                  <p style={{ margin: '0.25rem 0 0.75rem', fontSize: '0.88rem' }}>
                    Active session for {(loginSuccessUser || currentUser).email}.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onNavigate('records')}
                    >
                      <span>Go to My Records</span>
                      <ArrowRightIcon size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onNavigate('compare')}
                    >
                      <span>Compare Products</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setLoginSuccessUser(null);
                        onLogout();
                      }}
                    >
                      <LogOutIcon size={14} />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {authError ? (
            <div className="auth-alert auth-alert-error" role="alert">
              <AlertTriangleIcon size={18} />
              <div style={{ flex: 1 }}>
                <div>{authError}</div>
                {missingAccountEmail ? (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ marginTop: '0.55rem' }}
                    onClick={() => onGoToRegister(missingAccountEmail)}
                  >
                    <UserPlusIcon size={14} />
                    <span>Register This Email</span>
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          <form noValidate onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="field-label" htmlFor="login-email">
                Email Address *
              </label>
              <div className="input-with-icon">
                <span className="input-left-icon">
                  <MailIcon size={17} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  className={`input ${shouldShowError('email') ? 'input-error' : ''}`}
                  placeholder="you@example.com"
                  value={values.email}
                  aria-invalid={shouldShowError('email')}
                  aria-describedby={shouldShowError('email') ? 'login-email-error' : undefined}
                  onChange={(e) => handleChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                />
              </div>
              {shouldShowError('email') ? (
                <p id="login-email-error" className="field-error">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div className="form-group">
              <label className="field-label" htmlFor="login-password">
                Password *
              </label>
              <div className="input-with-icon">
                <span className="input-left-icon">
                  <LockIcon size={17} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`input input-has-toggle ${
                    shouldShowError('password') ? 'input-error' : ''
                  }`}
                  placeholder="Enter your password"
                  value={values.password}
                  aria-invalid={shouldShowError('password')}
                  aria-describedby={
                    shouldShowError('password') ? 'login-password-error' : undefined
                  }
                  onChange={(e) => handleChange('password', e.target.value)}
                  onBlur={() => handleBlur('password')}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
              {shouldShowError('password') ? (
                <p id="login-password-error" className="field-error">
                  {errors.password}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={isSubmitting}
            >
              <LogInIcon size={18} />
              <span>{isSubmitting ? 'Signing In...' : 'Log In'}</span>
            </button>
          </form>

          <div className="auth-switch-row">
            <span>New to CompareBuy – Legal Awareness?</span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onGoToRegister(values.email.trim())}
            >
              <UserPlusIcon size={15} />
              <span>Create an Account</span>
            </button>
          </div>
        </div>

        <aside className="card auth-aside">
          <span className="category-chip" style={{ alignSelf: 'flex-start' }}>
            Connected Auth Flow
          </span>
          <h3 style={{ marginTop: '0.85rem' }}>Seamless Account Access</h3>
          <p style={{ color: 'var(--color-ink-secondary)', fontSize: '0.93rem' }}>
            Your login connects directly with CompareBuy registration. New accounts created on the
            Register page can sign in immediately here.
          </p>

          <ul className="feature-bullets" style={{ marginTop: '0.5rem', marginBottom: '1.25rem' }}>
            <li>
              <CheckIcon size={15} />
              <span>Passwords verified via browser SHA-256 hashing</span>
            </li>
            <li>
              <CheckIcon size={15} />
              <span>Instant feedback for missing accounts or invalid fields</span>
            </li>
            <li>
              <CheckIcon size={15} />
              <span>One-click redirect to Registration with email preserved</span>
            </li>
          </ul>

          <div className="action-box">
            <strong>Registered Accounts Available:</strong> {registeredUsers.length}
            {registeredUsers.length === 0
              ? ' — Register your first account to test signing in.'
              : ''}
          </div>
        </aside>
      </div>
    </section>
  );
}
