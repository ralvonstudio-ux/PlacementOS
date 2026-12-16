import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, ChevronDown, Clock, Settings, LogOut, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { NotificationBell } from '@/features/notifications/components/NotificationBell';
import { getHomePathForRole } from '@/features/auth/utils/roleHome';
import { BrandMark } from '@/features/auth/components/AuthShell';

/** Root dashboard for each role — no "back" makes sense from here. */
const HOME_PATHS = new Set(['/candidate', '/faculty', '/tpo', '/admin']);

/** Time-of-day greeting, on the same India clock the top bar shows. */
const greetingFor = (d: Date): string => {
  const h = Number(d.toLocaleString('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' })) % 24;
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 17) return 'Good afternoon';
  return 'Good evening';
};

const formatDate = (d: Date): string =>
  d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

const formatTime = (d: Date): string =>
  d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function ProfileMenu({ displayName, roleLabel, onClose }: { displayName: string; roleLabel: string; onClose: () => void }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute right-0 top-[calc(100%+8px)] z-50 w-60 bg-white rounded-2xl border border-[#E8E8E8] shadow-[0_16px_48px_rgba(0,0,0,0.14)] overflow-hidden py-1.5"
    >
      <div className="px-4 py-2.5 border-b border-gray-50">
        <p className="text-sm font-semibold text-gray-900 truncate">{displayName}</p>
        <p className="text-xs text-gray-400">{roleLabel}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          onClose();
          navigate('/settings');
        }}
        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
      >
        <Settings className="w-4 h-4 text-gray-400" />
        Settings
      </button>
      <div className="border-t border-gray-50 mt-1 pt-1">
        <button
          type="button"
          onClick={() => {
            onClose();
            void logout();
          }}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
        >
          <LogOut className="w-4 h-4" />
          Log Out
        </button>
      </div>
    </div>
  );
}

interface TopbarProps {
  onMenuToggle: () => void;
  /** Faculty on mobile navigates via the bottom tab bar instead — the
   *  sidebar it would otherwise open isn't rendered there at all. */
  hideMenuButton?: boolean;
}

export const Topbar = ({ onMenuToggle, hideMenuButton }: TopbarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const ROLE_LABELS: Record<string, string> = { faculty: 'Trainer', tpo: 'TPO', candidate: 'Student' };

  const now = useNow();
  const greeting = greetingFor(now);
  const date = formatDate(now);
  const time = formatTime(now);

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const initials = user ? `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase() : '?';
  const displayName = user ? `${user.firstName} ${user.lastName}` : '';

  // Tracks how many in-app navigations have happened this session, so the back
  // arrow can pop the SPA history when there's somewhere to go back to, and
  // fall back to the role's dashboard when the page was opened directly (e.g.
  // a fresh tab or a deep link) where navigate(-1) would exit the app instead.
  const navDepth = useRef(0);
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    navDepth.current += 1;
  }, [location.pathname]);

  const showBack = !!user && !HOME_PATHS.has(location.pathname);
  const handleBack = () => {
    if (navDepth.current > 0) navigate(-1);
    else navigate(user ? getHomePathForRole(user.role) : '/');
  };

  return (
    <header className="sticky top-0 z-20 pt-safe border-b px-3 sm:px-8 bg-white/[0.85] backdrop-blur-xl backdrop-saturate-150 border-gray-200/70">
      <div className="flex h-14 sm:h-[60px] items-center w-full gap-1.5 sm:gap-4 max-w-7xl mx-auto">
        {!hideMenuButton && (
          <button
            onClick={onMenuToggle}
            className="p-2 -ml-1 rounded-xl transition-colors lg:hidden text-gray-500 hover:bg-violet-50 hover:text-violet-700"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {showBack && (
          <button
            onClick={handleBack}
            className="p-2.5 -ml-1 rounded-xl transition-colors text-gray-500 hover:bg-violet-50 hover:text-violet-700 active:scale-95 active:bg-violet-50"
            aria-label="Go back"
            title="Back"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
          </button>
        )}

        {/* Logo + greeting + name — tapping any of it returns to this role's home dashboard. */}
        <button
          type="button"
          onClick={() => navigate(user ? getHomePathForRole(user.role) : '/')}
          className="group flex min-w-0 items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 -ml-0.5 text-left transition-colors hover:bg-violet-50 active:bg-violet-50"
          title="Go to home"
          aria-label={user ? `${greeting}, ${user.firstName} — go to home` : 'Go to home'}
        >
          <BrandMark className="h-9 w-9 text-base transition-transform group-active:scale-95" />
          <span className="flex min-w-0 flex-col items-start">
            <span className="text-[11px] font-medium leading-tight text-gray-500">{greeting},</span>
            <span className="max-w-[44vw] truncate text-[15px] font-bold leading-tight text-gray-900 group-hover:text-violet-700 sm:max-w-none">
              {user?.firstName ?? 'there'}
            </span>
          </span>
        </button>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden lg:flex items-center gap-1.5 h-8.5 px-3.5 rounded-full bg-white border border-[#E8E8E8] text-[12px] font-semibold text-gray-600 select-none tabular-nums">
            <Clock className="w-3.5 h-3.5 text-gray-400" strokeWidth={1.5} />
            {time} IST
          </div>

          <span className="hidden md:flex items-center gap-1.5 h-8.5 px-3.5 rounded-full bg-white border border-[#E8E8E8] text-[12px] font-medium text-gray-500 select-none">
            <svg className="w-3.5 h-3.5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {date}
          </span>

          <NotificationBell />

          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen((v) => !v)}
              className={cn(
                'ml-0.5 flex items-center gap-1.5 p-1 rounded-full transition-all duration-200',
                'bg-white border border-[#E8E8E8] hover:bg-violet-50 hover:border-violet-200 shadow-sm'
              )}
              aria-label="Profile"
            >
              <span className="w-7 h-7 rounded-full bg-violet-100 border border-violet-200 flex items-center justify-center text-[11px] font-bold text-violet-700">
                {initials}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 hidden md:block mr-1" />
            </button>
            {profileMenuOpen && (
              <ProfileMenu
                displayName={displayName}
                roleLabel={(user?.role && ROLE_LABELS[user.role]) || 'Staff'}
                onClose={() => setProfileMenuOpen(false)}
              />
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
