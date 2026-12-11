import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Bell, LogOut, LayoutDashboard, Radio } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import getSocket from '../services/socket';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/outdoor-sports', label: 'Outdoor Sports' },
  { to: '/indoor-sports', label: 'Indoor Sports' },
  { to: '/live-scores', label: 'Live Scores', live: true },
  { to: '/upcoming-matches', label: 'Upcoming Matches' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/announcements', label: 'Announcements' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, isAuthenticated, logout, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    const fetchUnread = async () => {
      try {
        const { data } = await api.get('/notifications');
        setUnreadCount((data.notifications || []).filter((n) => !n.is_read).length);
      } catch {
        // ignore if unavailable
      }
    };
    fetchUnread();
    const socket = getSocket();
    const onNewNotif = () => fetchUnread();
    socket.on('notification:new', onNewNotif);
    return () => {
      socket.off('notification:new', onNewNotif);
    };
  }, [isAuthenticated]);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-au-navy pb-3 pt-3 shadow-md">
      {/* Top University Utility Strip */}
      <div className="mx-auto mb-2 hidden max-w-7xl items-center justify-between px-4 text-xs text-slate-200 md:flex">
        <div className="flex items-center gap-3">
          <span className="font-semibold tracking-wide text-white">ANURAG UNIVERSITY</span>
          <span className="text-slate-400">|</span>
          <span>Venkatapur, Ghatkesar, Hyderabad, Telangana</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="rounded-full bg-au-red/20 px-2.5 py-0.5 font-semibold text-red-200">
            WHERE CHAMPIONS ARE MADE
          </span>
          <Link to="/indoor-sports" className="hover:text-white underline-offset-2 hover:underline">
            Instant Indoor Booking
          </Link>
        </div>
      </div>

      {/* White Rounded Navigation Bar (Anurag University Design Identity) */}
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <nav className="flex items-center justify-between rounded-2xl bg-white px-4 py-2.5 shadow-nav lg:rounded-full lg:px-5">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <img
              src="/images/anurag-logo.svg"
              alt="Anurag University CampusConnect"
              className="h-10 w-auto sm:h-11"
            />
          </Link>

          {/* Desktop Links */}
          <div className="hidden items-center gap-1 xl:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold transition-all ${
                    isActive
                      ? 'bg-au-navy text-white shadow-sm'
                      : 'text-au-navy hover:bg-au-grey hover:text-au-red'
                  }`
                }
              >
                {item.live && <Radio className="h-3.5 w-3.5 text-au-red live-pulse" />}
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Action Pill Buttons */}
          <div className="hidden items-center gap-2.5 lg:flex">
            {isAuthenticated ? (
              <>
                {user?.role === 'student' && (
                  <Link
                    to="/student/notifications"
                    className="relative rounded-full bg-au-grey p-2 text-au-navy transition hover:bg-slate-200"
                    title="Notifications"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-au-red px-1 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                )}
                <Link to={getDashboardPath()} className="au-btn-red py-2 text-xs">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  {user?.role?.toUpperCase()} DASHBOARD
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-full border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  title="Logout"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-au-navy/25 px-4 py-2 text-xs font-bold text-au-navy transition hover:bg-au-grey"
                >
                  Login
                </Link>
                <Link to="/register" className="au-btn-red py-2 text-xs">
                  Register Now
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-slate-200 p-2 text-au-navy lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="mt-2 rounded-2xl bg-white p-4 shadow-xl lg:hidden">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive ? 'bg-au-navy text-white' : 'text-au-navy hover:bg-au-grey'
                    }`
                  }
                >
                  {item.live && <Radio className="h-4 w-4 text-au-red live-pulse" />}
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to={getDashboardPath()}
                    onClick={() => setMobileOpen(false)}
                    className="au-btn-red w-full justify-center"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Go to {user?.role} Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full rounded-full border border-slate-300 py-2 text-sm font-semibold text-slate-700"
                  >
                    Logout ({user?.full_name})
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="au-btn-outline w-full justify-center text-xs"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="au-btn-red w-full justify-center text-xs"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
