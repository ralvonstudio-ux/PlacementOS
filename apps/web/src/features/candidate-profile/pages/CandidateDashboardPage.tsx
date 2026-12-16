import { useState, useEffect, useMemo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, MessageSquare, Users2, Calculator, Building2, BookMarked, ShieldCheck, FileCheck2, Briefcase, Star,
  ChevronRight, KeyRound, CalendarClock, PlayCircle, CheckCircle2, type LucideIcon,
} from 'lucide-react';
import type { TestForCandidate } from '@placementos/types';
import { PageContainer } from '@/components/workspace/PageContainer';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useMyTests } from '@/features/tests/hooks/useTests';
import { useMyProfile, useMyLeetCodeStats, useSaveMyProfile } from '@/features/candidate-profile/hooks/useCandidateProfile';
import { LeetCodeStatsCard } from '@/features/candidate-profile/components/LeetCodeStatsCard';
import { extractErrorMessage } from '@/services/api';
import { cn } from '@/lib/utils';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatToday(): string {
  return new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** Where a not-yet-submitted test stands, in the words a student needs. */
function testStatus(t: TestForCandidate): { label: string; tone: 'live' | 'soon' | 'wait'; icon: LucideIcon } {
  if (t.attemptStatus === 'in_progress') return { label: 'In progress — resume now', tone: 'live', icon: PlayCircle };
  if (t.scheduledAt && new Date(t.scheduledAt) > new Date()) {
    const at = new Date(t.scheduledAt).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    return { label: `Opens ${at}`, tone: 'soon', icon: CalendarClock };
  }
  if (!t.codeIssued) return { label: 'Waiting for access code', tone: 'wait', icon: KeyRound };
  return { label: 'Open — ready to start', tone: 'live', icon: PlayCircle };
}

function SectionLabel({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-[13px] font-bold text-gray-500 uppercase tracking-wider">{children}</h2>
      {action}
    </div>
  );
}

const TILE_TONES = {
  blue: 'bg-blue-50 text-blue-600',
  rose: 'bg-rose-50 text-rose-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
  cyan: 'bg-cyan-50 text-cyan-600',
} as const;

function Tile({ icon: Icon, label, tone, onClick, badge }: { icon: LucideIcon; label: string; tone: keyof typeof TILE_TONES; onClick: () => void; badge?: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pressable group relative flex flex-col items-center gap-2 rounded-2xl bg-white border border-gray-100 shadow-sm px-1.5 py-3.5 sm:py-5 hover:shadow-md hover:border-gray-200 transition-shadow"
    >
      <span className={cn('flex items-center justify-center w-11 h-11 rounded-2xl', TILE_TONES[tone])}>
        <Icon className="w-5 h-5" strokeWidth={2} />
      </span>
      <span className="text-[12px] sm:text-[13px] font-semibold text-gray-800 leading-tight text-center line-clamp-2">{label}</span>
      {!!badge && (
        <span className="absolute top-2 right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-pink-500 text-white text-[10px] font-bold leading-[18px] text-center">
          {badge}
        </span>
      )}
    </button>
  );
}

function PrepCard({ icon: Icon, title, description, gradient, onClick }: { icon: LucideIcon; title: string; description: string; gradient: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pressable group snap-start shrink-0 w-[68%] xs:w-[58%] sm:w-auto flex flex-col text-left rounded-2xl bg-white border border-gray-100 shadow-sm p-4 sm:p-5 hover:shadow-md hover:border-gray-200 transition-shadow"
    >
      <span className={cn('flex items-center justify-center w-11 h-11 rounded-2xl text-white shadow-sm bg-gradient-to-br', gradient)}>
        <Icon className="w-5 h-5" strokeWidth={2} />
      </span>
      <span className="mt-4 text-[15px] font-bold text-gray-900 leading-snug">{title}</span>
      <span className="mt-0.5 text-[13px] text-gray-500 leading-snug">{description}</span>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet-600">
        Start practising <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </button>
  );
}

export function CandidateDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: tests = [], isLoading: testsLoading } = useMyTests();
  const { data: profile } = useMyProfile();
  const hasLeetCode = !!profile?.leetcodeUsername;
  const { data: leetStats, isLoading: leetLoading, isError: leetError, error: leetFetchError, isFetching: leetFetching, refetch: refetchLeet } = useMyLeetCodeStats(hasLeetCode);

  const { mutateAsync: saveProfile, isPending: isSavingLeetCode } = useSaveMyProfile();
  const [leetUsername, setLeetUsername] = useState('');
  const [leetError2, setLeetError2] = useState('');
  const [editingLeetCode, setEditingLeetCode] = useState(false);

  useEffect(() => setLeetUsername(profile?.leetcodeUsername ?? ''), [profile]);

  const pending = useMemo(() => tests.filter((t) => t.attemptStatus !== 'submitted'), [tests]);
  const completed = tests.length - pending.length;
  // In-progress first, then open now, then soonest scheduled.
  const upNext = useMemo(() => {
    const rank = (t: TestForCandidate) => (t.attemptStatus === 'in_progress' ? 0 : testStatus(t).tone === 'live' ? 1 : testStatus(t).tone === 'soon' ? 2 : 3);
    return [...pending].sort((a, b) => rank(a) - rank(b) || (a.scheduledAt ?? '').localeCompare(b.scheduledAt ?? ''))[0];
  }, [pending]);

  async function handleSaveLeetCode() {
    setLeetError2('');
    try {
      await saveProfile({ leetcodeUsername: leetUsername.trim() });
      setEditingLeetCode(false);
    } catch (err) {
      setLeetError2(extractErrorMessage(err));
    }
  }

  const stats = [
    { label: 'Pending tests', value: testsLoading ? '–' : pending.length },
    { label: 'Completed', value: testsLoading ? '–' : completed },
    { label: 'LeetCode solved', value: leetStats ? leetStats.totalSolved : '–' },
  ];

  const nextStatus = upNext ? testStatus(upNext) : null;

  return (
    <PageContainer className="pt-4 pb-6 sm:pt-6 sm:pb-10">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-5">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-violet-600 to-pink-500 text-white p-5 sm:p-7 shadow-lg shadow-violet-500/25 lg:col-span-2">
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute right-10 -bottom-14 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />
          <div className="relative">
            <p className="text-sm text-white/80">{greeting()},</p>
            <h1 className="font-display text-[28px] sm:text-4xl font-bold leading-tight mt-0.5">{user?.firstName ?? 'there'}</h1>
            <p className="text-sm text-white/70 mt-1">{formatToday()}</p>

            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
              {stats.map((s) => (
                <div key={s.label} className="rounded-2xl bg-white/15 backdrop-blur-sm ring-1 ring-white/20 px-3 py-2.5 sm:px-4 sm:py-3">
                  <p className="font-display text-xl sm:text-2xl font-bold tabular-nums leading-none">{s.value}</p>
                  <p className="text-[11px] sm:text-xs text-white/75 mt-1.5 leading-tight">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Up next */}
        <section className="lg:col-start-3 lg:row-start-1 flex flex-col">
          <SectionLabel
            action={
              <button type="button" onClick={() => navigate('/candidate/tests')} className="text-xs font-semibold text-violet-600 hover:text-violet-700 py-1">
                All tests
              </button>
            }
          >
            Up next
          </SectionLabel>
          {testsLoading ? (
            <div className="h-[132px] lg:flex-1 bg-gray-100 rounded-2xl animate-pulse" />
          ) : upNext && nextStatus ? (
            <button
              type="button"
              onClick={() => navigate('/candidate/tests')}
              className="pressable lg:flex-1 w-full text-left rounded-2xl bg-white border border-gray-100 shadow-sm p-4 sm:p-5 hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="flex items-start gap-3">
                <span className="flex items-center justify-center w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-bold text-gray-900 leading-snug line-clamp-2">{upNext.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {upNext.questionCount} questions · {upNext.durationMinutes} min · {upNext.totalMarks} marks
                  </p>
                </div>
              </div>
              <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full',
                    nextStatus.tone === 'live' && 'bg-emerald-50 text-emerald-700',
                    nextStatus.tone === 'soon' && 'bg-violet-50 text-violet-700',
                    nextStatus.tone === 'wait' && 'bg-gray-100 text-gray-600'
                  )}
                >
                  <nextStatus.icon className="w-3.5 h-3.5" /> {nextStatus.label}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
              </div>
              {pending.length > 1 && <p className="text-[11px] text-gray-400 mt-2">+{pending.length - 1} more pending</p>}
            </button>
          ) : (
            <div className="lg:flex-1 rounded-2xl bg-white border border-gray-100 shadow-sm p-5 flex items-center gap-3">
              <span className="flex items-center justify-center w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-gray-900">You&apos;re all caught up</p>
                <p className="text-xs text-gray-500 mt-0.5">New tests for your batch will appear here.</p>
              </div>
            </div>
          )}
        </section>

        {/* LeetCode */}
        <section className="lg:col-span-2">
          <SectionLabel>LeetCode progress</SectionLabel>
          {hasLeetCode && !editingLeetCode ? (
            <LeetCodeStatsCard
              username={profile.leetcodeUsername ?? ''}
              stats={leetStats}
              isLoading={leetLoading}
              isError={leetError}
              errorMessage={extractErrorMessage(leetFetchError)}
              isFetching={leetFetching}
              onRefresh={() => refetchLeet()}
              onEditUsername={() => setEditingLeetCode(true)}
              compact
            />
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
              <p className="text-sm text-gray-500 mb-3">Link your LeetCode account to track your solved-question stats right here.</p>
              <div className="flex flex-col xs:flex-row xs:items-center gap-2.5">
                <input
                  value={leetUsername}
                  onChange={(e) => setLeetUsername(e.target.value)}
                  placeholder="Your LeetCode username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full xs:flex-1 min-w-0 h-11 px-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveLeetCode}
                    disabled={isSavingLeetCode || !leetUsername.trim()}
                    className="pressable flex-1 xs:flex-none h-11 px-5 rounded-xl bg-violet-600 hover:bg-violet-700 text-sm font-semibold text-white transition-colors disabled:opacity-50"
                  >
                    Save
                  </button>
                  {hasLeetCode && (
                    <button onClick={() => setEditingLeetCode(false)} className="h-11 px-3 text-sm font-medium text-gray-500 hover:text-gray-700">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
              {leetError2 && <p className="text-sm text-red-600 mt-2">{leetError2}</p>}
            </div>
          )}
        </section>

        {/* Quick access */}
        <section className="lg:col-start-3">
          <SectionLabel>Quick access</SectionLabel>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <Tile icon={FileText} label="Resume" tone="blue" onClick={() => navigate('/candidate/resume')} />
            <Tile icon={ShieldCheck} label="Tests" tone="rose" badge={pending.length} onClick={() => navigate('/candidate/tests')} />
            <Tile icon={BookMarked} label="Practice Sheets" tone="emerald" onClick={() => navigate('/candidate/practice-sheets')} />
            <Tile icon={FileCheck2} label="Worksheets" tone="amber" onClick={() => navigate('/candidate/worksheets')} />
            <Tile icon={Briefcase} label="Placement Drives" tone="violet" onClick={() => navigate('/candidate/placements')} />
            <Tile icon={Star} label="Trainer Feedback" tone="cyan" onClick={() => navigate('/candidate/trainer-feedback')} />
          </div>
        </section>

        {/* Interview preparation — swipeable row on phones, grid on larger screens */}
        <section className="lg:col-span-3">
          <SectionLabel>Interview preparation</SectionLabel>
          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-px-4 no-scrollbar pb-1 sm:grid sm:grid-cols-2 xl:grid-cols-4 sm:gap-4 sm:overflow-visible">
            <PrepCard icon={MessageSquare} title="PI Questions" description="Personal interview practice" gradient="from-violet-500 to-violet-700" onClick={() => navigate('/candidate/practice/pi')} />
            <PrepCard icon={Users2} title="GD Questions" description="Group discussion topics" gradient="from-amber-400 to-orange-500" onClick={() => navigate('/candidate/practice/gd')} />
            <PrepCard icon={Calculator} title="Aptitude & Reasoning" description="Quant and logical reasoning" gradient="from-emerald-400 to-emerald-600" onClick={() => navigate('/candidate/practice/aptitude')} />
            <PrepCard icon={Building2} title="Company Questions" description="Previously asked, by company" gradient="from-cyan-400 to-blue-600" onClick={() => navigate('/candidate/practice/company')} />
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
