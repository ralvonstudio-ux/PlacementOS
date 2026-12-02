import { useNavigate } from 'react-router-dom';
import { Users, KeyRound, BookOpen, Users2, ArrowRight, LayoutGrid, CalendarClock, Upload } from 'lucide-react';
import { PageContainer } from '@/components/workspace/PageContainer';
import { WorkspaceHeader } from '@/components/workspace/WorkspaceHeader';
import { useAdminFacultyList } from '../hooks/useAdminFaculty';

function StatCard({ icon: Icon, label, value, sub, accent }: { icon: typeof Users; label: string; value: string | number; sub?: string; accent: string }) {
  return (
    <div className="bento-tile flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${accent}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="font-display text-3xl font-bold text-gray-900 mt-4">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

function QuickLink({ icon: Icon, title, description, onClick }: { icon: typeof Users; title: string; description: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="bento-tile group w-full flex flex-col gap-4 text-left"
    >
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <ArrowRight className="w-4 h-4 text-gray-300 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-500" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        <p className="text-xs text-gray-500 mt-0.5">{description}</p>
      </div>
    </button>
  );
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { data, isLoading } = useAdminFacultyList({ limit: 100 });
  const faculty = data?.data ?? [];

  const activeCount = faculty.filter((f) => f.employmentStatus === 'active').length;
  const withLoginCount = faculty.filter((f) => !!f.loginEmail).length;
  const unassignedCount = faculty.filter((f) => f.assignedBatches.length === 0 && f.tracks.length === 0).length;

  return (
    <PageContainer>
      <WorkspaceHeader title="Admin Dashboard" subtitle="Manage teacher accounts and trainer assignments" />

      <div className="bento">
        {/* Featured action — the admin's main job, so it gets the large tile. */}
        <button
          onClick={() => navigate('/admin/faculty')}
          className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-700 via-violet-600 to-pink-500 p-6 text-left text-white shadow-md shadow-violet-600/20 sm:col-span-2 lg:row-span-2 flex flex-col justify-between min-h-[220px]"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10" aria-hidden="true" />
          <div className="relative w-11 h-11 rounded-xl bg-white/15 ring-1 ring-white/25 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div className="relative">
            <p className="font-display text-2xl font-bold">Manage Faculty</p>
            <p className="mt-1 max-w-sm text-sm text-white/75">Create teacher accounts, and assign trainers to their batches and tracks</p>
            <span className="mt-5 inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white text-violet-700 text-sm font-semibold">
              Open faculty <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </button>

        <StatCard icon={Users} label="Total Faculty" value={isLoading ? '—' : faculty.length} accent="bg-violet-50 text-violet-600" />
        <StatCard icon={Users} label="Active" value={isLoading ? '—' : activeCount} accent="bg-green-50 text-green-600" />
        <StatCard icon={KeyRound} label="With Login" value={isLoading ? '—' : withLoginCount} sub={!isLoading ? `${faculty.length - withLoginCount} pending` : undefined} accent="bg-pink-50 text-pink-600" />
        <StatCard icon={BookOpen} label="Unassigned" value={isLoading ? '—' : unassignedCount} sub="No batch or track yet" accent="bg-amber-50 text-amber-600" />

        <QuickLink
          icon={Users2}
          title="Manage Candidates"
          description="Create and manage student portal logins"
          onClick={() => navigate('/admin/candidates')}
        />
        <QuickLink
          icon={CalendarClock}
          title="Timetable"
          description="Weekly schedule, master grid, and substitute coverage"
          onClick={() => navigate('/tpo/timetable')}
        />
        <QuickLink
          icon={Upload}
          title="Data Import"
          description="Bulk-import faculty, candidates, or the training schedule"
          onClick={() => navigate('/tpo/import')}
        />
        <QuickLink
          icon={LayoutGrid}
          title="Full TPO Workspace"
          description="Insights, leave approvals, training plan, tests, and more"
          onClick={() => navigate('/tpo')}
        />
      </div>
    </PageContainer>
  );
}
