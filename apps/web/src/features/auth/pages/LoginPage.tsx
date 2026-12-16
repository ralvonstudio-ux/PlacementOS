import { useState, useEffect, FormEvent } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { User, Lock, Loader2, Eye, EyeOff, ArrowRight, LifeBuoy } from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import { getHomePathForRole } from '../utils/roleHome';
import type { UserRole } from '@placementos/types';
import { pingServerAwake } from '../../../services/api';
import { AuthShell, authInputCls, authPrimaryBtnCls } from '../components/AuthShell';

export const LoginPage = () => {
  const { login, isAuthenticated, user } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false);

  // The backend may run on a free-tier host that spins down when idle, so the
  // first request after inactivity can take 30-50s to wake it. Ping it the
  // moment this page loads so the real login request has a better chance of
  // hitting an already-warm server instead of paying the cold-start cost itself.
  useEffect(() => {
    pingServerAwake();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      setSlowLoading(false);
      return;
    }
    const timer = setTimeout(() => setSlowLoading(true), 4000);
    return () => clearTimeout(timer);
  }, [isLoading]);

  const goHome = (role: UserRole) => {
    const from = (location.state as { from?: string })?.from ?? getHomePathForRole(role);
    navigate(from, { replace: true });
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      goHome(user.role);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user]);

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setError('');
    setIsLoading(true);

    try {
      const loggedInUser = await login(email.trim(), password);
      goHome(loggedInUser.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="sr-only">PlacementOS — Sign In</h1>

      <div className="mb-6">
        <h2 className="font-display text-[26px] font-bold leading-tight text-gray-900 sm:text-3xl">Welcome back</h2>
        <p className="mt-1.5 text-sm text-gray-500">Sign in with the login your placement cell gave you.</p>
      </div>
      {(location.state as { notice?: string } | null)?.notice && (
        <p className="mb-4 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">{(location.state as { notice?: string }).notice}</p>
      )}

      <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">
            Email or Username
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="email"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email or username"
              className={authInputCls}
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <Link to="/forgot-password" className="-my-1 py-1 text-xs font-semibold text-violet-600 hover:text-violet-700">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              enterKeyHint="go"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className={`${authInputCls} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-0 top-1/2 flex h-12 w-12 sm:h-11 sm:w-11 -translate-y-1/2 items-center justify-center text-gray-400 transition-colors hover:text-gray-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3">
            <p className="text-sm font-medium text-red-600">{error}</p>
          </div>
        )}

        {slowLoading && (
          <div className="rounded-xl border border-violet-100 bg-violet-50 px-4 py-3">
            <p className="text-sm font-medium text-violet-700">
              Waking up the server — this can take up to a minute the first time today.
            </p>
          </div>
        )}

        <button type="submit" disabled={isLoading || !email || !password} className={`${authPrimaryBtnCls} !mt-6`}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {slowLoading ? 'Waking up server…' : 'Signing in…'}
            </>
          ) : (
            <>
              Sign In
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 flex items-start gap-3 rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-100">
        <LifeBuoy className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
        <p className="text-sm text-gray-500">
          <span className="font-semibold text-gray-900">Need help?</span> Contact your TPO administrator for your login details.
        </p>
      </div>
    </AuthShell>
  );
};
