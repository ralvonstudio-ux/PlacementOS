import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Lock, KeyRound, Loader2, ArrowLeft, ArrowRight, Eye, EyeOff, CheckCircle2, MailCheck } from 'lucide-react';
import { authApi } from '../api/auth.api';
import { AuthShell, authInputCls, authPrimaryBtnCls } from '../components/AuthShell';

type Step = 'request' | 'code' | 'done';

const inputCls = authInputCls;
const primaryBtn = authPrimaryBtnCls;

function Field({ id, label, icon: Icon, children }: { id: string; label: string; icon: typeof User; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        {children}
      </div>
    </div>
  );
}

/** Self-service password reset: identifier → 6-digit code by email → new password. */
export const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // The link in the email opens straight on the code step with the identifier filled in.
  const [step, setStep] = useState<Step>(params.get('step') === 'code' && params.get('id') ? 'code' : 'request');
  const [identifier, setIdentifier] = useState(params.get('id') ?? '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function requestCode(e?: FormEvent) {
    e?.preventDefault();
    if (!identifier.trim()) return;
    setError('');
    setBusy(true);
    try {
      await authApi.forgotPassword(identifier.trim());
      setNotice("If that account exists and has an email on file, we've sent it a 6-digit code. It expires in 10 minutes.");
      setStep('code');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError('Your new password must be at least 8 characters.');
    if (password !== confirm) return setError("The two passwords don't match.");
    setBusy(true);
    try {
      await authApi.resetPassword({ identifier: identifier.trim(), code: code.trim(), newPassword: password });
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 ring-1 ring-violet-100">
          {step === 'done' ? <CheckCircle2 className="w-6 h-6 text-green-600" /> : <KeyRound className="w-5 h-5 text-violet-600" />}
        </div>

        {step === 'request' && (
          <>
            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold text-gray-900">Forgot your password?</h1>
              <p className="mt-1 text-sm text-gray-500">Enter your roll number or email. We'll email you a 6-digit code to set a new password.</p>
            </div>
            <form onSubmit={requestCode} noValidate className="space-y-4">
              <Field id="identifier" label="Roll number or email" icon={User}>
                <input id="identifier" autoComplete="username" autoFocus value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="e.g. cse-2026-014 or you@college.edu" className={inputCls} />
              </Field>
              {error && <p className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}
              <button type="submit" disabled={busy || !identifier.trim()} className={primaryBtn}>
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Send code <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>
          </>
        )}

        {step === 'code' && (
          <>
            <div className="mb-5">
              <h1 className="font-display text-2xl font-bold text-gray-900">Check your email</h1>
              <p className="mt-1 text-sm text-gray-500">Enter the code we sent for <span className="text-gray-900 font-medium">{identifier}</span> and choose a new password.</p>
            </div>
            {notice && (
              <p className="mb-4 flex gap-2 rounded-xl bg-violet-50 border border-violet-100 px-4 py-3 text-sm text-violet-800">
                <MailCheck className="w-4 h-4 shrink-0 mt-0.5" /> {notice}
              </p>
            )}
            <form onSubmit={resetPassword} noValidate className="space-y-4">
              <Field id="code" label="6-digit code" icon={KeyRound}>
                <input
                  id="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••••"
                  className={`${inputCls} tracking-[0.5em] font-mono text-lg`}
                />
              </Field>
              <Field id="new-password" label="New password" icon={Lock}>
                <input id="new-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className={`${inputCls} pr-11`} />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-0 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center text-gray-400 hover:text-gray-600" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </Field>
              <Field id="confirm-password" label="Confirm new password" icon={Lock}>
                <input id="confirm-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Type it again" className={inputCls} />
              </Field>
              {error && <p className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}
              <button type="submit" disabled={busy || code.length !== 6 || !password || !confirm} className={primaryBtn}>
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Set new password'}
              </button>
              <p className="text-center text-sm text-gray-500">
                No email?{' '}
                <button type="button" onClick={() => requestCode()} disabled={busy} className="font-semibold text-violet-600 hover:text-violet-700 disabled:opacity-50">Send a new code</button>
                {' '}· check spam, or ask your TPO to reset it.
              </p>
            </form>
          </>
        )}

        {step === 'done' && (
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900">Password updated</h1>
            <p className="mt-1 mb-5 text-sm text-gray-500">You can sign in with your new password. You've been signed out on your other devices.</p>
            <button onClick={() => navigate('/login', { replace: true })} className={primaryBtn}>
              Go to sign in <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step !== 'done' && (
          <div className="mt-5 pt-4 border-t border-gray-100">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900">
              <ArrowLeft className="w-4 h-4" /> Back to sign in
            </Link>
          </div>
        )}
    </AuthShell>
  );
};
