import { useAuth } from '../../lib/auth-context.tsx';
import { ROLE_LABELS, type Role } from '@corex/shared';
import { LogOut, Bell, User } from 'lucide-react';

interface Props {
  role: Role;
}

export default function DashboardShell({ role }: Props) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex bg-surface-muted">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-primary text-white shrink-0">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-primary-600">
          <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center font-bold text-sm select-none">
            CX
          </div>
          <div>
            <div className="font-semibold text-sm leading-tight">COREX</div>
            <div className="text-xs text-primary-200 leading-tight">SDNB Vaishnav</div>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <div className="px-3 py-2">
            <p className="text-xs text-primary-300 uppercase tracking-wider font-medium mb-2">
              {ROLE_LABELS[role]}
            </p>
            <SidebarItem label="Dashboard" href="#" active />
            {/* Phase 2+: real navigation items per role */}
            <SidebarItem label="Directory"  href="#" />
            <SidebarItem label="Reports"    href="#" />
            <SidebarItem label="Settings"   href="#" />
          </div>
        </nav>

        <div className="p-4 border-t border-primary-600">
          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm text-primary-200 hover:text-white w-full px-3 py-2 rounded-md hover:bg-primary-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="bg-white border-b border-surface-border px-4 md:px-6 h-14 flex items-center justify-between shrink-0">
          <div className="md:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-sm">
              CX
            </div>
            <span className="font-semibold text-sm text-gray-900">COREX</span>
          </div>
          <div className="hidden md:block" />

          <div className="flex items-center gap-3">
            <button aria-label="Notifications" className="relative p-2 rounded-full hover:bg-surface-muted text-gray-500 hover:text-gray-900">
              <Bell className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary-100 text-primary flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900 leading-tight">{user?.name}</p>
                <p className="text-xs text-gray-500">{ROLE_LABELS[role]}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-6">
          <div className="max-w-4xl">
            <h1 className="text-xl font-semibold text-gray-900 mb-1">
              Welcome, {user?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm text-gray-500 mb-6">
              {ROLE_LABELS[role]} · SDNB Vaishnav College for Women
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Phase 1 placeholder cards */}
              {['Modules loading in Phase 2+', 'Attendance', 'Gate Pass', 'Events', 'Complaints', 'Reports'].map(label => (
                <div key={label} className="card">
                  <p className="text-sm font-medium text-gray-700">{label}</p>
                  <p className="text-xs text-gray-400 mt-1">Coming soon</p>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-surface-border flex justify-around py-2 z-10">
          <MobileNavItem label="Home"      />
          <MobileNavItem label="Scan"      />
          <MobileNavItem label="Requests"  />
          <MobileNavItem label="Profile"   />
        </nav>
      </div>
    </div>
  );
}

function SidebarItem({ label, href, active }: { label: string; href: string; active?: boolean }) {
  return (
    <a
      href={href}
      className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
        active
          ? 'bg-white/20 text-white font-medium'
          : 'text-primary-200 hover:bg-white/10 hover:text-white'
      }`}
    >
      {label}
    </a>
  );
}

function MobileNavItem({ label }: { label: string }) {
  return (
    <button className="flex flex-col items-center gap-0.5 px-4 py-1 text-gray-500 hover:text-primary">
      <div className="w-5 h-5 rounded bg-gray-200" />
      <span className="text-xs">{label}</span>
    </button>
  );
}
