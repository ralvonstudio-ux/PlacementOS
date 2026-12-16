import { Suspense, useState, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { BottomNav, BOTTOM_NAV_ROLES } from '@/components/sidebar/BottomNav';
import { Topbar } from '@/components/topbar/Topbar';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { HighPriorityMessageOverlay } from '@/features/notifications/components/HighPriorityMessageOverlay';
import { cn } from '@/lib/utils';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const { user } = useAuth();
  // Trainers and students get a bottom tab bar on phones; its "More" tab opens
  // the same sidebar as a drawer, so the hamburger in the top bar goes away.
  const hasBottomNav = !!user && BOTTOM_NAV_ROLES.has(user.role);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // `main` (not window) is the actual scroll container here, and React Router
  // never resets its scrollTop on navigation — so leaving a page scrolled down
  // and opening a new one left that new page's header off-screen until the
  // user manually scrolled back up.
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  const canReceiveMessages = user?.role === 'candidate' || user?.role === 'faculty';

  return (
    // 100dvh, not 100vh: on phones 100vh is taller than the visible area while
    // the browser's address bar is showing, which pushed the tab bar off-screen.
    <div className={cn('flex h-screen h-[100dvh] overflow-hidden bg-gray-50')}>
      {canReceiveMessages && <HighPriorityMessageOverlay />}

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-950/30 backdrop-blur-[2px] lg:hidden animate-in fade-in duration-200"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="print:hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      </div>

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden lg:ml-[260px] print:ml-0">
        <div className="print:hidden">
          <Topbar onMenuToggle={() => setSidebarOpen((prev) => !prev)} hideMenuButton={hasBottomNav} />
        </div>

        <main ref={mainRef} className={cn('flex-1 overflow-y-auto overflow-x-hidden overscroll-contain flex flex-col', hasBottomNav && 'pb-tabbar lg:pb-0')}>
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center py-24">
                <Loader2 className="w-7 h-7 text-violet-500 animate-spin" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>

        <BottomNav onMore={() => setSidebarOpen((v) => !v)} moreOpen={sidebarOpen} />
      </div>
    </div>
  );
}
