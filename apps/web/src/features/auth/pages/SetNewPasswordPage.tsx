import { useState, type FormEvent } from 'react';
import { Lock, KeyRound, Loader2, Eye, EyeOff } from 'lucide-react';
import { authApi } from '../api/auth.api';
import { useAuth } from '../hooks/useAuth';
import { extractErrorMessage } from '@/services/api';
import { AuthShell, authInputCls, authPrimaryBtnCls } from '../components/AuthShell';

/** Shown instead of the app while the account still has a temporary password (a slip or email from
 *  the placement cell). The server refuses every other request until it's replaced. */
export const SetNewPasswordPage = () => {
  const { user, logout } = useAuth();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError('Your new password must be at least 8 characters.');
    if (password === current) return setError('Choose a password different from the temporary one.');
    if (password !== confirm) return setError("The two passwords don't match.");
    setBusy(true);
    try {
      await authApi.changePassword({ currentPassword: current, newPassword: password });
      // Changing the password ends every session, this one included — sign in again with the new one.
      await logout('Password updated. Sign in with your new password.');
    } catch (err) {
      setError(extractErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 ring-1 ring-violet-100">
        <KeyRound className="w-5 h-5 text-violet-600" />
      </div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-gray-900">Choose your own password</h1>
        <p className="mt-1 text-sm text-gray-500">
          {user?.firstName ? `Hi ${user.firstName}, you` : 'You'} signed in with a temporary password from your placement cell. Set one only you know before you continue.
        </p>
      </div>
      <form onSubmit={submit} noValidate className="space-y-4">
        {[
          { id: 'current', label: 'Temporary password', value: current, set: setCurrent, auto: 'current-password', ph: 'The one you were given' },
          { id: 'new', label: 'New password', value: password, set: setPassword, auto: 'new-password', ph: 'At least 8 characters' },
          { id: 'confirm', label: 'Confirm new password', value: confirm, set: setConfirm, auto: 'new-password', ph: 'Type it again' },
        ].map((f) => (
          <div key={f.id}>
            <label htmlFor={f.id} className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              <input
                id={f.id}
                type={show ? 'text' : 'password'}
                autoComplete={f.auto}
                autoFocus={f.id === 'current'}
                value={f.value}
                onChange={(e) => f.set(e.target.value)}
                placeholder={f.ph}
                className={`${authInputCls} ${f.id === 'new' ? 'pr-11' : ''}`}
              />
              {f.id === 'new' && (
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-0 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center text-gray-400 hover:text-gray-600" aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>
        ))}
        {error && <p className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}
        <button type="submit" disabled={busy || !current || !password || !confirm} className={authPrimaryBtnCls}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Set password'}
        </button>
        <button type="button" onClick={() => logout()} className="w-full text-sm text-gray-500 hover:text-gray-900">Sign out</button>
      </form>
    </AuthShell>
  );
};
