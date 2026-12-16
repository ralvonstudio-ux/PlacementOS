import type { ReactNode } from 'react';
import { Building2, ShieldCheck, Sparkles, TrendingUp, CalendarCheck2, Briefcase } from 'lucide-react';

/** Shared light inputs/buttons for the sign-in and password-reset forms. */
export const authInputCls =
  'w-full h-12 sm:h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-white text-base text-gray-900 placeholder-gray-400 shadow-sm ' +
  'focus:outline-none focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 transition-all duration-150';
export const authPrimaryBtnCls =
  'w-full h-12 sm:h-11 rounded-xl bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-base font-semibold text-white ' +
  'flex items-center justify-center gap-2 transition-all duration-200 shadow-sm shadow-violet-600/20 ' +
  'disabled:opacity-50 disabled:cursor-not-allowed';

export function BrandMark({ className = 'h-10 w-10 text-lg' }: { className?: string }) {
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-pink-500 font-display font-extrabold text-white shadow-sm ${className}`}>
      P
    </div>
  );
}

function Wordmark({ inverted = false }: { inverted?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <BrandMark className={inverted ? 'h-10 w-10 text-lg ring-1 ring-white/30' : 'h-10 w-10 text-lg'} />
      <div className="leading-tight">
        <p className={`font-display text-lg font-bold tracking-tight ${inverted ? 'text-white' : 'text-gray-900'}`}>PlacementOS</p>
        <p className={`text-xs font-medium ${inverted ? 'text-white/60' : 'text-gray-400'}`}>Training &amp; Placement Cell</p>
      </div>
    </div>
  );
}

/** Ring gauge for the hero's attendance tile. */
function Ring({ value }: { value: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 84 84" className="h-20 w-20 -rotate-90">
      <circle cx="42" cy="42" r={r} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="8" />
      <circle cx="42" cy="42" r={r} fill="none" stroke="#22D3EE" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} />
    </svg>
  );
}

const tile = 'rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm';

/** Decorative product preview shown in the hero banner — a bento of what the platform does. */
function HeroBento() {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-6 auto-rows-[minmax(88px,1fr)] gap-3 text-white" aria-hidden="true">
      <div className={`${tile} col-span-3 row-span-2 flex flex-col justify-between`}>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60">
          <CalendarCheck2 className="h-4 w-4" /> Attendance today
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Ring value={92} />
            <span className="absolute inset-0 flex items-center justify-center font-display text-xl font-bold">92%</span>
          </div>
          <div className="text-sm text-white/70">
            <p className="font-semibold text-white">Across every batch</p>
            <p>Marked by trainers in seconds</p>
          </div>
        </div>
      </div>

      <div className={`${tile} col-span-3 flex flex-col justify-between`}>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60">
          <Building2 className="h-4 w-4" /> Placement drives
        </div>
        <p className="font-display text-base font-semibold leading-snug">Eligibility, rounds &amp; offers — tracked end to end</p>
      </div>

      <div className={`${tile} col-span-3 flex flex-col justify-between`}>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60">
          <ShieldCheck className="h-4 w-4" /> Proctored tests
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-xs text-white/70"><span>Aptitude · Coding</span><span>Live</span></div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full w-2/3 rounded-full bg-pink-400" /></div>
        </div>
      </div>

      <div className={`${tile} col-span-4 flex flex-col justify-between bg-white/[0.12]`}>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pink-200">
          <Sparkles className="h-4 w-4" /> AI briefing
        </div>
        <p className="text-sm leading-relaxed text-white/85">One-click summaries of attendance, alerts and trainer feedback for your whole cell.</p>
      </div>

      <div className={`${tile} col-span-2 flex flex-col justify-between`}>
        <TrendingUp className="h-5 w-5 text-pink-300" />
        <div>
          <p className="font-display text-lg font-bold leading-none">Careers</p>
          <p className="mt-1 text-xs text-white/60">built here</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Split-screen frame for the unauthenticated pages: a brand hero banner on the
 * left (desktop) or top (mobile), and the form on the right.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-white lg:bg-gray-50 font-sans text-gray-900 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* ── Hero banner — desktop ─────────────────────────────────────────── */}
      <aside className="relative hidden p-4 lg:block lg:h-screen">
        <div className="relative flex h-full flex-col gap-8 overflow-hidden rounded-[28px] bg-gradient-to-br from-violet-700 via-violet-600 to-violet-900 p-10 xl:p-12">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }}
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-pink-400/30 blur-[100px]" aria-hidden="true" />

          <div className="relative"><Wordmark inverted /></div>

          <div className="relative max-w-lg">
            <h2 className="font-display text-4xl font-bold leading-[1.1] text-white xl:text-5xl">
              Every placement step, <span className="text-pink-300">in one place.</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/70">
              Training schedules, attendance, tests and drives for students, trainers and the TPO.
            </p>
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col">
            <HeroBento />
          </div>
        </div>
      </aside>

      {/* ── Form side ─────────────────────────────────────────────────────── */}
      <main className="flex min-h-screen min-h-[100dvh] flex-col lg:min-h-0 lg:h-screen lg:overflow-y-auto">
        {/* Brand header — phones/tablets. The form sheet below rises over its
            rounded bottom edge, so the two read as one screen. */}
        <div className="relative overflow-hidden bg-gradient-to-br from-violet-700 via-violet-600 to-violet-900 px-6 pb-16 pt-[calc(env(safe-area-inset-top)+2rem)] sm:px-10 lg:hidden">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }}
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-pink-400/30 blur-[80px]" aria-hidden="true" />
          <div className="relative mx-auto w-full max-w-[440px]">
            <Wordmark inverted />
            <p className="mt-7 font-display text-[26px] font-bold leading-[1.15] text-white sm:text-3xl">
              Every placement step,
              <br />
              <span className="text-pink-300">in one place.</span>
            </p>
            <div className="mt-5 flex flex-wrap gap-2" aria-hidden="true">
              {[
                { icon: CalendarCheck2, label: 'Attendance' },
                { icon: ShieldCheck, label: 'Tests' },
                { icon: Briefcase, label: 'Drives' },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/85 ring-1 ring-white/15">
                  <Icon className="h-3.5 w-3.5" /> {label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 -mt-8 flex flex-1 flex-col rounded-t-[28px] bg-white px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-8 shadow-[0_-12px_32px_-16px_rgba(15,23,42,0.25)] sm:px-10 lg:mt-0 lg:rounded-none lg:bg-gray-50 lg:px-12 lg:py-10 lg:shadow-none">
          <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col lg:justify-center">
            <div className="lg:rounded-3xl lg:border lg:border-gray-200/70 lg:bg-white lg:p-9 lg:shadow-lg lg:shadow-gray-900/5">{children}</div>
            <p className="mt-auto pt-8 text-center text-xs text-gray-400 lg:mt-8 lg:pt-0">© {new Date().getFullYear()} PlacementOS · Training &amp; Placement Cell</p>
          </div>
        </div>
      </main>
    </div>
  );
}
