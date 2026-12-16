import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardCheck, Sparkles, Library, FileCheck2, CalendarOff, ShieldCheck, ChevronRight, MapPin,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PageContainer } from '@/components/workspace/PageContainer';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useTrainingScheduleList } from '@/features/training-schedule/hooks/useTrainingSchedule';
import { useMyLeaveRequests } from '@/features/leave-requests/hooks/useLeaveRequests';
import { LeaveStatusBadge } from '@/features/leave-requests/components/LeaveStatusBadge';

function todayDayOfWeek(): number {
  const jsDay = new Date().getDay(); // 0=Sun..6=Sat
  return jsDay === 0 ? 7 : jsDay; // Sunday never matches a 1-6 schedule entry
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatToday(): string {
  return new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** Current wall-clock time as "HH:MM", comparable with schedule start/end times. */
function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatRange(from: string, to: string): string {
  return from === to ? from : `${from} → ${to}`;
}

interface QuickLink {
  icon: typeof ClipboardCheck;
  tone: string;
  title: string;
  subtitle: string;
  onClick: () => void;
  badge?: number;
}

function SectionLabel({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-[13px] font-bold text-gray-500 uppercase tracking-wider">{children}</h2>
      {action}
    </div>
  );
}

export function FacultyDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: entries = [], isLoading } = useTrainingScheduleList();
  const { data: leaveRequests = [] } = useMyLeaveRequests();

  const todaysSessions = entries
    .filter((e) => e.dayOfWeek === todayDayOfWeek())
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const pendingLeaveCount = leaveRequests.filter((r) => r.status === 'pending').length;
  const recentLeave = useMemo(
    () => [...leaveRequests].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 2),
    [leaveRequests]
  );

  const quickLinks: QuickLink[] = [
    { tone: 'bg-violet-50 text-violet-600', icon: ClipboardCheck, title: 'My Batches', subtitle: 'View your batches and mark attendance', onClick: () => navigate('/faculty/batches') },
    { tone: 'bg-amber-50 text-amber-600', icon: Sparkles, title: 'Training Plan', subtitle: 'Your day-by-day teaching plan', onClick: () => navigate('/faculty/training-plan') },
    { tone: 'bg-blue-50 text-blue-600', icon: Library, title: 'Question Bank & Papers', subtitle: 'Capture material and build papers', onClick: () => navigate('/faculty/question-bank') },
    { tone: 'bg-emerald-50 text-emerald-600', icon: FileCheck2, title: 'Worksheet Generator', subtitle: 'One-click practice, homework & more', onClick: () => navigate('/faculty/worksheets') },
    { tone: 'bg-rose-50 text-rose-600', icon: ShieldCheck, title: 'Tests', subtitle: 'AI-draft a test and send it for approval', onClick: () => navigate('/faculty/tests') },
    { tone: 'bg-cyan-50 text-cyan-600', icon: CalendarOff, title: 'Leave Requests', subtitle: 'Apply for leave or check status', onClick: () => navigate('/faculty/leave-requests'), badge: pendingLeaveCount },
  ];

  const now = nowHHMM();
  const isLive = (st: string, et: string) => st <= now && now < et;

  return (
    <PageContainer className="pt-4 pb-6 sm:pt-6 sm:pb-10">
      {/* Phones: one stacked column. Desktop: a bento — hero + leave on top,
          today's classes beside a grid of quick actions. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-5">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-violet-600 to-pink-500 text-white p-5 sm:p-7 shadow-lg shadow-violet-500/25 lg:col-span-2 lg:row-start-1 lg:flex lg:flex-col lg:justify-center">
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute right-10 -bottom-14 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />
          <div className="relative">
            <p className="text-sm text-white/80">{greeting()},</p>
            <h1 className="font-display text-[28px] sm:text-4xl font-bold mt-0.5 leading-tight">{user?.firstName ?? 'there'}</h1>
            <p className="text-sm text-white/70 mt-1">{formatToday()}</p>

            <div className="mt-5 flex flex-col xs:flex-row xs:items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/faculty/attendance')}
                className="pressable inline-flex items-center justify-center gap-2 h-12 px-5 rounded-2xl bg-white text-violet-700 text-sm font-bold shadow-sm hover:bg-white/90 transition-colors"
              >
                <ClipboardCheck className="w-[18px] h-[18px]" /> Mark Attendance
              </button>
              <div className="flex gap-2">
                <div className="flex-1 xs:flex-none rounded-2xl bg-white/15 ring-1 ring-white/20 px-3.5 py-2">
                  <p className="font-display text-lg font-bold leading-none tabular-nums">{isLoading ? '–' : todaysSessions.length}</p>
                  <p className="text-[11px] text-white/75 mt-1">Classes today</p>
                </div>
                <div className="flex-1 xs:flex-none rounded-2xl bg-white/15 ring-1 ring-white/20 px-3.5 py-2">
                  <p className="font-display text-lg font-bold leading-none tabular-nums">{pendingLeaveCount}</p>
                  <p className="text-[11px] text-white/75 mt-1">Leave pending</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Today's classes */}
        <section className="lg:col-start-1 lg:row-start-2">
          <SectionLabel>Today&apos;s classes</SectionLabel>
          {isLoading ? (
            <div className="space-y-2.5">
              {[1, 2].map((i) => <div key={i} className="h-[76px] bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : todaysSessions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center text-sm text-gray-400">
              No sessions scheduled for you today.
            </div>
          ) : (
            <ol className="space-y-2.5">
              {todaysSessions.map((s) => {
                const live = isLive(s.startTime, s.endTime);
                const done = s.endTime <= now;
                return (
                  <li key={s._id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/faculty/attendance/${encodeURIComponent(s.batch)}/${encodeURIComponent(s.track)}`)}
                      className={cn(
                        'pressable w-full flex items-stretch gap-3 rounded-2xl border bg-white shadow-sm p-3.5 text-left hover:shadow-md transition-shadow',
                        live ? 'border-violet-200 ring-2 ring-violet-500/15' : 'border-gray-100',
                        done && 'opacity-70'
                      )}
                    >
                      <div className={cn('flex flex-col items-center justify-center w-[58px] shrink-0 rounded-xl py-1.5', live ? 'bg-violet-600 text-white' : 'bg-gray-50 text-gray-700')}>
                        <span className="text-sm font-bold tabular-nums leading-none">{s.startTime}</span>
                        <span className={cn('text-[10px] mt-1 tabular-nums', live ? 'text-white/75' : 'text-gray-400')}>{s.endTime}</span>
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-gray-900 truncate">{s.track}</p>
                          {live && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-violet-700 bg-violet-50 px-1.5 py-0.5 rounded-md shrink-0">
                              <span className="w-1.5 h-1.5 rounded-full bg-violet-600 animate-pulse" /> Now
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500 min-w-0">
                          <span className="font-medium px-2 py-0.5 rounded-full bg-violet-50 text-violet-600 truncate">{s.batch}</span>
                          {s.room && (
                            <span className="inline-flex items-center gap-0.5 truncate">
                              <MapPin className="w-3 h-3 shrink-0" /> {s.room}
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300 shrink-0 self-center" />
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Quick actions */}
        <section className="lg:col-span-2 lg:col-start-2 lg:row-start-2">
          <SectionLabel>Quick actions</SectionLabel>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {quickLinks.map((l) => (
              <button
                key={l.title}
                type="button"
                onClick={l.onClick}
                className="pressable group relative flex flex-col items-start gap-3 sm:flex-row sm:items-center rounded-2xl bg-white border border-gray-100 shadow-sm p-3.5 sm:p-4 text-left hover:shadow-md hover:border-gray-200 transition-shadow"
              >
                <span className={cn('flex items-center justify-center w-11 h-11 rounded-2xl shrink-0', l.tone)}>
                  <l.icon className="w-5 h-5" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[13px] sm:text-sm font-bold text-gray-900 leading-snug">{l.title}</span>
                  <span className="block text-[11px] sm:text-xs text-gray-500 leading-snug mt-0.5 line-clamp-2">{l.subtitle}</span>
                </span>
                <ChevronRight className="hidden sm:block w-4 h-4 text-gray-300 shrink-0 transition-transform group-hover:translate-x-0.5" />
                {!!l.badge && (
                  <span className="absolute top-2.5 right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-pink-500 text-white text-[10px] font-bold leading-[18px] text-center" aria-label={`${l.badge} pending`}>
                    {l.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* My leave */}
        <section className="lg:col-start-3 lg:row-start-1 flex flex-col">
          <SectionLabel
            action={
              <button
                type="button"
                onClick={() => navigate('/faculty/leave-requests')}
                className="text-xs font-semibold text-violet-600 hover:text-violet-700 py-1"
              >
                Apply for leave
              </button>
            }
          >
            My leave
          </SectionLabel>
          {recentLeave.length === 0 ? (
            <div className="lg:flex-1 flex items-center justify-center bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center text-sm text-gray-400">
              No leave requests yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentLeave.map((r) => (
                <div key={r._id} className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{formatRange(r.fromDate, r.toDate)}</p>
                    <p className="text-xs text-gray-400 truncate">{r.reason}</p>
                  </div>
                  <LeaveStatusBadge status={r.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
