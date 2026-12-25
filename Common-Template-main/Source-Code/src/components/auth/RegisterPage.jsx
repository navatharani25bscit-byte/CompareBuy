import { useState, useMemo, useEffect } from 'react';
import {
  getPasswordStrength,
  hashPassword,
  validateRegistration,
} from '../../utils/validationHelpers';
import {
  UserPlusIcon,
  UserIcon,
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  CheckIcon,
  ArrowRightIcon,
  ScaleIcon,
  LogInIcon,
} from '../common/Icons';

const INITIAL_VALUES = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function RegisterPage({
  prefilledEmail = '',
  registeredUsers,
  currentUser,
  onRegisterUser,
  onGoToLogin,
}) {
  const [values, setValues] = useState({
    ...INITIAL_VALUES,
    email: prefilledEmail,
  });
  const [touched, setTouched] = useState({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [successInfo, setSuccessInfo] = useState(null);
  const [formBannerError, setFormBannerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (prefilledEmail) {
      setValues((prev) => ({ ...prev, email: prefilledEmail }));
    }
  }, [prefilledEmail]);

  const existingEmails = useMemo(
    () => registeredUsers.map((user) => user.email.toLowerCase()),
    [registeredUsers]
  );

  const errors = useMemo(
    () => validateRegistration(values, existingEmails),
    [values, existingEmails]
  );

  const strength = useMemo(() => getPasswordStrength(values.password), [values.password]);

  function handleChange(field, nextValue) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (formBannerError) setFormBannerError('');
    if (successInfo) setSuccessInfo(null);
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
    setTouched({ name: true, email: true, password: true, confirmPassword: true });

    if (Object.keys(errors).length > 0) {
      setSuccessInfo(null);
      setFormBannerError('Please fix the highlighted fields below before creating your account.');
      return;
    }

    setIsSubmitting(true);
    try {
      const passwordHash = await hashPassword(values.password);
      const newUser = {
        id: `user-${Date.now()}`,
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        passwordHash,
        createdAt: new Date().toISOString(),
      };

      onRegisterUser(newUser);
      setFormBannerError('');
      setSuccessInfo(newUser);
      setValues(INITIAL_VALUES);
      setTouched({});
      setSubmittedOnce(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  const meterColor =
    strength.variant === 'safe'
      ? 'var(--color-safe)'
      : strength.variant === 'warn'
        ? 'var(--color-gold-bright)'
        : strength.variant === 'danger'
          ? 'var(--color-danger)'
          : 'var(--color-border)';

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">
            <UserPlusIcon size={14} />
            <span>Account Setup</span>
          </div>
          <h2>Create Your CompareBuy Account</h2>
          <p className="section-subtitle">
            Register to personalize your purchase records, bookmark consumer rights guides, and sign
            in cleanly across sessions.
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
              <h3 style={{ margin: 0 }}>User Registration</h3>
              <span style={{ fontSize: '0.84rem', color: 'var(--color-ink-muted)' }}>
                CompareBuy – Legal Awareness
              </span>
            </div>
          </div>

          {successInfo ? (
            <div className="auth-alert auth-alert-success" role="status">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', width: '100%' }}>
                <ShieldCheckIcon size={20} />
                <div style={{ flex: 1 }}>
                  <strong>Registration successful! Welcome, {successInfo.name}.</strong>
                  <p style={{ margin: '0.3rem 0 0.75rem', fontSize: '0.88rem' }}>
                    Your account ({successInfo.email}) has been created. Proceed to the login page to
                    sign in with your email and password.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onGoToLogin(successInfo.email)}
                  >
                    <LogInIcon size={14} />
                    <span>Proceed to Log In</span>
                    <ArrowRightIcon size={14} />
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {formBannerError ? (
            <div className="auth-alert auth-alert-error" role="alert">
              <AlertTriangleIcon size={18} />
              <span>{formBannerError}</span>
            </div>
          ) : null}

          <form noValidate onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="field-label" htmlFor="reg-name">
                Full Name *
              </label>
              <div className="input-with-icon">
                <span className="input-left-icon">
                  <UserIcon size={17} />
                </span>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  className={`input ${shouldShowError('name') ? 'input-error' : ''}`}
                  placeholder="Enter your full name"
                  value={values.name}
                  aria-invalid={shouldShowError('name')}
                  aria-describedby={shouldShowError('name') ? 'reg-name-error' : undefined}
                  onChange={(e) => handleChange('name', e.target.value)}
                  onBlur={() => handleBlur('name')}
                />
              </div>
              {shouldShowError('name') ? (
                <p id="reg-name-error" className="field-error">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="form-group">
              <label className="field-label" htmlFor="reg-email">
                Email Address *
              </label>
              <div className="input-with-icon">
                <span className="input-left-icon">
                  <MailIcon size={17} />
                </span>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  className={`input ${shouldShowError('email') ? 'input-error' : ''}`}
                  placeholder="you@example.com"
                  value={values.email}
                  aria-invalid={shouldShowError('email')}
                  aria-describedby={shouldShowError('email') ? 'reg-email-error' : undefined}
                  onChange={(e) => handleChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                />
              </div>
              {shouldShowError('email') ? (
                <p id="reg-email-error" className="field-error">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div className="form-group">
              <label className="field-label" htmlFor="reg-password">
                Password *
              </label>
              <div className="input-with-icon">
                <span className="input-left-icon">
                  <LockIcon size={17} />
                </span>
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`input input-has-toggle ${
                    shouldShowError('password') ? 'input-error' : ''
                  }`}
                  placeholder="At least 8 characters"
                  value={values.password}
                  aria-invalid={shouldShowError('password')}
                  aria-describedby={
                    shouldShowError('password') ? 'reg-password-error' : 'reg-password-help'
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

              <div className="strength-row" id="reg-password-help">
                <div className="score-meter" style={{ marginBottom: 0, flex: 1 }} aria-hidden="true">
                  <div
                    className="score-meter-fill"
                    style={{ width: `${strength.score}%`, backgroundColor: meterColor }}
                  />
                </div>
                <span className="strength-label">{strength.label}</span>
              </div>

              <div className="password-rules">
                <span className={strength.checks.minLength ? 'rule-met' : ''}>
                  <CheckIcon size={13} /> 8+ chars
                </span>
                <span className={strength.checks.hasUpper ? 'rule-met' : ''}>
                  <CheckIcon size={13} /> Uppercase
                </span>
                <span className={strength.checks.hasLower ? 'rule-met' : ''}>
                  <CheckIcon size={13} /> Lowercase
                </span>
                <span className={strength.checks.hasNumber ? 'rule-met' : ''}>
                  <CheckIcon size={13} /> Number
                </span>
              </div>

              {shouldShowError('password') ? (
                <p id="reg-password-error" className="field-error">
                  {errors.password}
                </p>
              ) : null}
            </div>

            <div className="form-group">
              <label className="field-label" htmlFor="reg-confirm">
                Confirm Password *
              </label>
              <div className="input-with-icon">
                <span className="input-left-icon">
                  <LockIcon size={17} />
                </span>
                <input
                  id="reg-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`input input-has-toggle ${
                    shouldShowError('confirmPassword') ? 'input-error' : ''
                  }`}
                  placeholder="Re-enter your password"
                  value={values.confirmPassword}
                  aria-invalid={shouldShowError('confirmPassword')}
                  aria-describedby={
                    shouldShowError('confirmPassword') ? 'reg-confirm-error' : undefined
                  }
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  onBlur={() => handleBlur('confirmPassword')}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  onClick={() => setShowConfirm((prev) => !prev)}
                >
                  {showConfirm ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
              {shouldShowError('confirmPassword') ? (
                <p id="reg-confirm-error" className="field-error">
                  {errors.confirmPassword}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={isSubmitting}
            >
              <UserPlusIcon size={18} />
              <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
            </button>
          </form>

          <div className="auth-switch-row">
            <span>Already have an account?</span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onGoToLogin(values.email.trim())}
            >
              <LogInIcon size={15} />
              <span>Log In</span>
            </button>
          </div>
        </div>

        <aside className="card auth-aside">
          <span className="category-chip" style={{ alignSelf: 'flex-start' }}>
            Member Benefits
          </span>
          <h3 style={{ marginTop: '0.85rem' }}>Shop Smarter with Verified Awareness</h3>
          <p style={{ color: 'var(--color-ink-secondary)', fontSize: '0.93rem' }}>
            Creating a CompareBuy profile keeps your shopping logs and consumer rights tools
            tailored to your purchases.
          </p>

          <ul className="feature-bullets" style={{ marginTop: '0.5rem', marginBottom: '1.25rem' }}>
            <li>
              <CheckIcon size={15} />
              <span>Organize invoices and warranty deadlines in My Records</span>
            </li>
            <li>
              <CheckIcon size={15} />
              <span>Compare offers for hidden checkout fees and arbitration clauses</span>
            </li>
            <li>
              <CheckIcon size={15} />
              <span>Bookmark plain-English legal guides for quick disputes</span>
            </li>
            <li>
              <CheckIcon size={15} />
              <span>Privacy-first: passwords are hashed locally via SHA-256</span>
            </li>
          </ul>

          {currentUser ? (
            <div className="action-box">
              <strong>Signed-in Profile:</strong> {currentUser.name} ({currentUser.email})
            </div>
          ) : (
            <div className="action-box">
              <strong>Registered Profiles in Browser:</strong> {registeredUsers.length}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
