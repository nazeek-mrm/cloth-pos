import { type FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Logo, LogoMark } from '../components/Logo';
import { api } from '../lib/api';
import { useAuth } from '../store/auth';

const RECENT_EMAILS_KEY = 'pos_recent_emails';

function getRecentEmails(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_EMAILS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function saveRecentEmail(email: string) {
  const normalized = email.trim();
  if (!normalized) return;
  const next = [normalized, ...getRecentEmails().filter((e) => e.toLowerCase() !== normalized.toLowerCase())].slice(0, 10);
  localStorage.setItem(RECENT_EMAILS_KEY, JSON.stringify(next));
}

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot-password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<'request' | 'reset'>('request');
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resent, setResent] = useState(false);

  const recentEmails = getRecentEmails();

  if (user) return <Navigate to="/" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      await login(email, password);
      saveRecentEmail(email);
      navigate('/');
    } catch (err: any) {
      setError(
        err?.response?.data?.errors?.email?.[0] ??
        err?.response?.data?.message ??
        'Could not sign in. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const openForgotModal = () => {
    setResetEmail(email);
    setResetCode('');
    setNewPassword('');
    setConfirmPassword('');
    setForgotStep('request');
    setForgotError('');
    setResent(false);
    setForgotOpen(true);
  };

  const requestResetCode = async () => {
    await api.post('/forgot-password', { email: resetEmail });
  };

  const handleRequestCode = async (e: FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setResent(false);
    setForgotLoading(true);
    try {
      await requestResetCode();
      setForgotStep('reset');
    } catch (err: any) {
      setForgotError(
        err?.response?.data?.errors?.email?.[0] ??
        err?.response?.data?.message ??
        'Unable to send reset code. Please check the email.'
      );
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResendCode = async () => {
    setForgotError('');
    setResent(false);
    setResendLoading(true);
    try {
      await requestResetCode();
      setResent(true);
    } catch (err: any) {
      setForgotError(
        err?.response?.data?.errors?.email?.[0] ??
        err?.response?.data?.message ??
        'Unable to resend reset code. Please try again.'
      );
    } finally {
      setResendLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setForgotLoading(true);
    try {
      const { data } = await api.post('/reset-password', {
        email: resetEmail,
        code: resetCode,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setEmail(resetEmail);
      setPassword('');
      setForgotOpen(false);
      setError('');
      setNotice(data.message ?? 'Password updated successfully. You can sign in now.');
    } catch (err: any) {
      const errors = err?.response?.data?.errors;
      setForgotError(
        errors?.code?.[0] ??
        errors?.password?.[0] ??
        errors?.email?.[0] ??
        err?.response?.data?.message ??
        'Could not reset password. Please try again.'
      );
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#071D15] via-wine to-[#0A261C] p-4 sm:p-8">
      {/* Subtle boutique glow & stitch grid */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-gold/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl border border-gold/35 bg-paper shadow-[0_28px_80px_-15px_rgba(0,0,0,0.55)] lg:min-h-[600px] lg:grid-cols-2">
        {/* Left Classify Brand Panel */}
        <div className="relative hidden flex-col justify-between bg-gradient-to-b from-[#144534] to-[#092219] p-10 lg:p-12 text-cream lg:flex">
          <div>
            <Logo light />
          </div>

          <div className="my-8">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
              Boutique Atelier &amp; Retail Suite
            </div>
            <h1 className="font-serif text-3xl font-semibold leading-snug text-cream">
              Style made simple,<br />checkout made fast.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-rose/90">
              Scan clothes, print bills, and keep counter &amp; online stock in perfect harmony.
            </p>
          </div>

          <div className="text-xs text-rose/75">
            <span>&copy; {new Date().getFullYear()} Ken&rsquo;s Collection</span>
          </div>
        </div>

        {/* Right Sign-in Card */}
        <div className="flex flex-col justify-center bg-paper p-7 sm:p-10 lg:p-12">
          <div className="mb-6 flex flex-col items-center lg:hidden">
            <LogoMark className="h-14 w-14" />
            <div className="mt-2 font-serif text-2xl font-semibold text-wine">Ken&rsquo;s Collection</div>
          </div>

          <div className="mb-6">
            <div className="eyebrow mb-1">Staff Sign-In</div>
            <h2 className="font-serif text-3xl font-semibold text-wine">Welcome back</h2>
            <p className="mt-1 text-sm text-mauve">Enter your credentials to access the counter.</p>
            <div className="rule mt-4"><span /></div>
          </div>

          {notice && (
            <div className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
              {notice}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-rose bg-cream px-3.5 py-2.5 text-sm text-wine">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-wine/90">
                User ID
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-mauve">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  list="recent-emails"
                  placeholder="Enter Your UserID"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-rose/80 bg-white py-2.5 pl-10 pr-3.5 text-sm outline-none transition focus:border-wine focus:ring-2 focus:ring-mauve/30"
                />
                <datalist id="recent-emails">
                  {recentEmails.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-wine/90">
                  Password
                </label>
                <button
                  type="button"
                  onClick={openForgotModal}
                  className="text-xs font-medium text-wine underline-offset-2 hover:text-mauve hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-mauve">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter Your Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-rose/80 bg-white py-2.5 pl-10 pr-11 text-sm outline-none transition focus:border-wine focus:ring-2 focus:ring-mauve/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-2.5 flex items-center px-1.5 text-mauve transition hover:text-wine"
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-wine py-3 text-sm font-semibold tracking-wide text-cream shadow-md shadow-wine/20 transition hover:bg-[#144735] disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'SIGN IN'}
            </button>
          </form>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-rose/40 bg-paper p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-serif text-xl font-semibold text-wine">Reset Password</h3>
              </div>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-mauve hover:bg-cream hover:text-wine"
              >
                ✕
              </button>
            </div>

            {forgotError && (
              <div className="mt-4 rounded-xl border border-rose bg-cream px-3 py-2 text-xs text-wine">
                {forgotError}
              </div>
            )}

            {forgotStep === 'request' ? (
              <form onSubmit={handleRequestCode} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="reset-email" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-wine">
                    User ID
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    required
                    className="w-full rounded-xl border border-rose bg-white px-3 py-2.5 text-sm outline-none focus:border-wine focus:ring-2 focus:ring-mauve/30"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="w-1/3 rounded-xl border border-rose bg-white py-2.5 text-sm font-medium text-wine hover:bg-cream"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={forgotLoading}
                    className="w-2/3 rounded-xl bg-wine py-2.5 text-sm font-semibold text-cream hover:bg-mauve disabled:opacity-60"
                  >
                    {forgotLoading ? 'Sending...' : 'Send Reset Code'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="mt-4 space-y-3.5">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label htmlFor="reset-code" className="block text-xs font-semibold uppercase tracking-wider text-wine">
                      6-Digit Reset Code
                    </label>
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={resendLoading || forgotLoading}
                      className="text-xs font-medium text-wine underline-offset-2 hover:text-mauve hover:underline disabled:opacity-50"
                    >
                      {resendLoading ? 'Sending...' : resent ? 'Resent!' : 'Resend code'}
                    </button>
                  </div>
                  <input
                    id="reset-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value.trim())}
                    placeholder="123456"
                    required
                    className="w-full rounded-xl border border-rose bg-white px-3 py-2.5 text-center text-base font-semibold tracking-[0.35em] outline-none focus:border-wine focus:ring-2 focus:ring-mauve/30"
                  />
                </div>

                <div>
                  <label htmlFor="new-password" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-wine">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="w-full rounded-xl border border-rose bg-white py-2.5 pl-3 pr-10 text-sm outline-none focus:border-wine focus:ring-2 focus:ring-mauve/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                      className="absolute inset-y-0 right-2.5 flex items-center px-1.5 text-mauve hover:text-wine"
                    >
                      <EyeIcon open={showNewPassword} />
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="confirm-password" className="mb-1 block text-xs font-semibold uppercase tracking-wider text-wine">
                    Confirm Password
                  </label>
                  <input
                    id="confirm-password"
                    type={showNewPassword ? 'text' : 'password'}
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-rose bg-white px-3 py-2.5 text-sm outline-none focus:border-wine focus:ring-2 focus:ring-mauve/30"
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setForgotStep('request')}
                    className="w-1/3 rounded-xl border border-rose bg-white py-2.5 text-sm font-medium text-wine hover:bg-cream"
                  >
                    Back
                  </button>
                  <button
                    disabled={forgotLoading}
                    className="w-2/3 rounded-xl bg-wine py-2.5 text-sm font-semibold text-cream hover:bg-mauve disabled:opacity-60"
                  >
                    {forgotLoading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
