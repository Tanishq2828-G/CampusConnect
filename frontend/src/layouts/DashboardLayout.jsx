import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Trophy,
  ClipboardCheck,
  CalendarCheck,
  Building2,
  Bell,
  Medal,
  Users,
  Radio,
  Megaphone,
  BarChart3,
  Settings,
  ShieldAlert,
  FileSpreadsheet,
  Award,
  LogOut,
  Menu,
  X,
  Home,
  Sliders,
  Image as ImageIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_MENUS = {
  student: [
    { to: '/student/dashboard', label: 'Student Dashboard', icon: LayoutDashboard },
    { to: '/student/profile', label: 'My Profile', icon: User },
    { to: '/student/my-sports', label: 'My Sports', icon: Trophy },
    { to: '/student/register-sport', label: 'Sports Registration', icon: ClipboardCheck },
    { to: '/student/book-facility', label: 'Indoor Facility Booking', icon: Building2 },
    { to: '/student/my-bookings', label: 'My Bookings', icon: CalendarCheck },
    { to: '/student/notifications', label: 'My Notifications', icon: Bell },
    { to: '/student/results', label: 'Match Results', icon: Medal },
  ],
  faculty: [
    { to: '/faculty/dashboard', label: 'Faculty Dashboard', icon: LayoutDashboard },
    { to: '/faculty/activities', label: 'Department Activities', icon: Trophy },
    { to: '/faculty/participation', label: 'Student Participation', icon: Users },
    { to: '/faculty/announcements', label: 'Announcements', icon: Megaphone },
  ],
  coordinator: [
    { to: '/coordinator/dashboard', label: 'Coordinator Dashboard', icon: LayoutDashboard },
    { to: '/coordinator/sports', label: 'Manage Sports', icon: Trophy },
    { to: '/coordinator/teams', label: 'Manage Teams & Players', icon: Users },
    { to: '/coordinator/tournaments', label: 'Manage Tournaments', icon: Award },
    { to: '/coordinator/matches', label: 'Manage Matches', icon: CalendarCheck },
    { to: '/coordinator/live-scores', label: 'Live Score Controller', icon: Radio },
    { to: '/coordinator/registrations', label: 'Student Registrations', icon: ClipboardCheck },
    { to: '/coordinator/facilities', label: 'Facility Management', icon: Building2 },
    { to: '/coordinator/bookings', label: 'Booking Management', icon: Sliders },
    { to: '/coordinator/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/coordinator/reports', label: 'Reports', icon: FileSpreadsheet },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/roles', label: 'Role Management', icon: ShieldAlert },
    { to: '/admin/sports', label: 'Sports Management', icon: Trophy },
    { to: '/admin/tournaments', label: 'Tournament Management', icon: Award },
    { to: '/admin/facilities', label: 'Facility Management', icon: Building2 },
    { to: '/admin/posters', label: 'Promotional Posters', icon: ImageIcon },
    { to: '/admin/settings', label: 'System Settings', icon: Settings },
    { to: '/admin/reports', label: 'Reports', icon: FileSpreadsheet },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: ClipboardCheck },
  ],
  director: [
    { to: '/director/dashboard', label: 'Director Dashboard', icon: LayoutDashboard },
    { to: '/director/analytics', label: 'Sports Analytics', icon: BarChart3 },
    { to: '/director/departments', label: 'Department Statistics', icon: Users },
    { to: '/director/tournaments', label: 'Tournament Reports', icon: Award },
    { to: '/director/facilities', label: 'Facility Utilization', icon: Building2 },
    { to: '/director/achievements', label: 'Student Achievements', icon: Medal },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const menu = ROLE_MENUS[user?.role] || ROLE_MENUS.student;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-au-grey">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-au-navy text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-1.5">
            <img src="/images/anurag-logo.svg" alt="Anurag University" className="h-8 w-auto" />
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-1 text-slate-300 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Badge */}
        <div className="border-b border-white/10 px-5 py-4">
          <span className="inline-block rounded-full bg-au-red px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            {user?.role} Portal
          </span>
          <p className="mt-2 truncate font-heading text-base font-bold text-white">{user?.full_name}</p>
          <p className="truncate text-xs text-slate-300">{user?.email}</p>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {menu.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-au-red text-white shadow-md'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-1.5">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
          >
            <Home className="h-4 w-4" />
            Public Website
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-200 transition hover:bg-au-red/30 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-au-border bg-white px-4 py-3 shadow-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-au-navy lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-au-red">
                Anurag University • CampusConnect
              </p>
              <h1 className="font-heading text-lg font-bold text-au-navy sm:text-xl">
                {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)} Workspace
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/live-scores" className="hidden rounded-full bg-au-grey px-3.5 py-1.5 text-xs font-bold text-au-navy hover:bg-slate-200 sm:inline-flex items-center gap-1.5">
              <Radio className="h-3.5 w-3.5 text-au-red live-pulse" />
              Live Scores
            </Link>
            <Link to="/announcements" className="rounded-full bg-au-grey p-2 text-au-navy hover:bg-slate-200" title="Announcements">
              <Megaphone className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
