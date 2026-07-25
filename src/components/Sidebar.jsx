import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UserPlus, Users, Search, LogOut, BookOpen } from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/leads', icon: Users, label: 'All Leads' },
  { to: '/add', icon: UserPlus, label: 'Add Lead' },
  { to: '/courses', icon: BookOpen, label: 'Courses' },
  { to: '/search', icon: Search, label: 'Search' },
];

export default function Sidebar({ user, onLogout }) {
  return (
    <aside className="w-64 bg-stemx-primary text-white min-h-screen flex flex-col shadow-xl">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-stemx-accent rounded-lg flex items-center justify-center font-bold text-lg">
            S
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">STEMX</h1>
            <p className="text-xs text-stemx-accent">Global</p>
          </div>
        </div>
        <p className="text-[11px] text-white/40 mt-2 tracking-wider uppercase">Lead Management System</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-stemx-secondary text-white shadow-md'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {user && (
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-stemx-accent/20 rounded-full flex items-center justify-center text-sm font-semibold text-stemx-accent">
              {user.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-[11px] text-white/40 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      )}
      <div className="p-4 border-t border-white/10">
        <p className="text-[11px] text-white/30 text-center">STEMX Global © 2026</p>
      </div>
    </aside>
  );
}
