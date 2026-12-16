import { Home, BookOpen, ClipboardCheck, MessageSquare, LayoutGrid, ShieldCheck, BookMarked, Briefcase, type LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useMyTests } from '@/features/tests/hooks/useTests';
import { cn } from '@/lib/utils';

/** Mobile-only tab bar for the two roles that live on their phones — trainers
 *  and students. The four destinations each reaches for most are one tap away;
 *  the fifth "More" tab opens the full sidebar as a drawer, so every page is
 *  still reachable. Renders nothing for other roles or at `lg` and up (the
 *  docked sidebar owns navigation there). */
interface Tab {
  label: string;
  icon: LucideIcon;
  path: string;
  end: boolean;
}

const FACULTY_TABS: Tab[] = [
  { label: 'Home', icon: Home, path: '/faculty', end: true },
  { label: 'Classes', icon: BookOpen, path: '/faculty/batches', end: false },
  { label: 'Attendance', icon: ClipboardCheck, path: '/faculty/attendance', end: false },
  { label: 'Messages', icon: MessageSquare, path: '/messages', end: false },
];

const CANDIDATE_TABS: Tab[] = [
  { label: 'Home', icon: Home, path: '/candidate', end: true },
  { label: 'Tests', icon: ShieldCheck, path: '/candidate/tests', end: false },
  { label: 'Practice', icon: BookMarked, path: '/candidate/practice-sheets', end: false },
  { label: 'Drives', icon: Briefcase, path: '/candidate/placements', end: false },
];

export const BOTTOM_NAV_ROLES = new Set(['faculty', 'candidate']);

function TabInner({ icon: Icon, label, isActive, badge }: { icon: LucideIcon; label: string; isActive: boolean; badge?: number }) {
  return (
    <>
      <span className="relative flex items-center justify-center w-14 h-8">
        {isActive && (
          <motion.span
            layoutId="bottom-nav-pill"
            className="absolute inset-0 rounded-full bg-violet-100/80"
            transition={{ type: 'spring', stiffness: 520, damping: 38 }}
          />
        )}
        <Icon className="relative w-[21px] h-[21px]" strokeWidth={isActive ? 2.3 : 1.9} />
        {!!badge && (
          <span className="absolute top-0 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-pink-500 text-white text-[9px] font-bold leading-4 text-center ring-2 ring-white">
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </span>
      <span className={cn('leading-none', isActive ? 'font-semibold' : 'font-medium')}>{label}</span>
    </>
  );
}

const tabClass = (isActive: boolean) =>
  cn(
    'flex flex-col items-center justify-center gap-1 pt-2 pb-1.5 text-[11px] select-none transition-colors active:opacity-70',
    isActive ? 'text-violet-700' : 'text-gray-500'
  );

function usePendingTestCount() {
  const { data: tests = [] } = useMyTests();
  return tests.filter((t) => t.attemptStatus !== 'submitted').length;
}

export function BottomNav({ onMore, moreOpen }: { onMore: () => void; moreOpen: boolean }) {
  const { user } = useAuth();
  const isCandidate = user?.role === 'candidate';
  // The pending-tests badge query lives in CandidateNav so it only runs for students.
  if (!user || !BOTTOM_NAV_ROLES.has(user.role)) return null;
  return isCandidate ? <CandidateNav onMore={onMore} moreOpen={moreOpen} /> : <Bar tabs={FACULTY_TABS} onMore={onMore} moreOpen={moreOpen} />;
}

function CandidateNav({ onMore, moreOpen }: { onMore: () => void; moreOpen: boolean }) {
  const pending = usePendingTestCount();
  return <Bar tabs={CANDIDATE_TABS} onMore={onMore} moreOpen={moreOpen} badges={{ '/candidate/tests': pending }} />;
}

function Bar({ tabs, onMore, moreOpen, badges = {} }: { tabs: Tab[]; onMore: () => void; moreOpen: boolean; badges?: Record<string, number> }) {
  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-xl backdrop-saturate-150 border-t border-gray-200/70 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.12)] pb-safe print:hidden"
      aria-label="Primary"
    >
      <div className="grid grid-cols-5 max-w-lg mx-auto">
        {tabs.map(({ label, icon, path, end }) => (
          <NavLink key={path} to={path} end={end} className={({ isActive }) => tabClass(isActive && !moreOpen)}>
            {({ isActive }) => <TabInner icon={icon} label={label} isActive={isActive && !moreOpen} badge={badges[path]} />}
          </NavLink>
        ))}
        <button type="button" onClick={onMore} className={tabClass(moreOpen)} aria-label="More pages" aria-expanded={moreOpen}>
          <TabInner icon={LayoutGrid} label="More" isActive={moreOpen} />
        </button>
      </div>
    </nav>
  );
}
