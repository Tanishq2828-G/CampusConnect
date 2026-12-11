import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  CalendarCheck,
  Bell,
  Radio,
  Building2,
  ClipboardCheck,
  User,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import api from '../../services/api';
import getSocket from '../../services/socket';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import LiveMatchCard from '../../components/LiveMatchCard';

export default function StudentDashboard() {
  const { user, profile } = useAuth();
  const [data, setData] = useState({
    registrations: [],
    bookings: [],
    notifications: [],
    liveMatches: [],
    upcomingMatches: [],
    facilities: [],
  });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [regRes, bkRes, notifRes, liveRes, upRes, facRes] = await Promise.all([
        api.get('/registrations/mine'),
        api.get('/bookings/mine'),
        api.get('/notifications'),
        api.get('/matches?status=live'),
        api.get('/matches?status=upcoming'),
        api.get('/facilities'),
      ]);
      setData({
        registrations: regRes.data.registrations || [],
        bookings: bkRes.data.bookings || [],
        notifications: notifRes.data.notifications || [],
        liveMatches: liveRes.data.matches || [],
        upcomingMatches: upRes.data.matches || [],
        facilities: facRes.data.facilities || [],
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    socket.on('score:updated', load);
    socket.on('notification:new', load);
    return () => {
      socket.off('score:updated', load);
      socket.off('notification:new', load);
    };
  }, []);

  if (loading) return <LoadingSpinner />;

  const upcomingBookings = data.bookings.filter((b) => b.status === 'confirmed');
  const unreadCount = data.notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-au-navy p-6 text-white shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-au-red px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
              Student Sports Portal
            </span>
            <h2 className="mt-3 font-heading text-2xl font-extrabold sm:text-3xl">
              Welcome, {user?.full_name}
            </h2>
            <p className="mt-1 text-sm text-slate-200">
              ID: <strong>{profile?.roll_number || 'Student'}</strong> • {profile?.department_code || 'AU'} • Year {profile?.year_of_study || 1} (Sec {profile?.section || 'A'})
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/student/book-facility" className="au-btn-red text-xs">
              <Building2 className="h-4 w-4" />
              Book Indoor Facility
            </Link>
            <Link
              to="/student/register-sport"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-au-navy hover:bg-slate-100"
            >
              <ClipboardCheck className="h-4 w-4 text-au-red" />
              Register for a Sport
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/student/my-sports" className="au-card p-5 hover:border-au-navy">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Registered Sports</span>
            <Trophy className="h-5 w-5 text-au-red" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-au-navy">{data.registrations.length}</p>
          <p className="mt-1 text-xs text-slate-500">View participation status →</p>
        </Link>

        <Link to="/student/my-bookings" className="au-card p-5 hover:border-au-navy">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Active Bookings</span>
            <CalendarCheck className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-au-navy">{upcomingBookings.length}</p>
          <p className="mt-1 text-xs text-slate-500">Manage indoor court slots →</p>
        </Link>

        <Link to="/student/notifications" className="au-card p-5 hover:border-au-navy">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Unread Alerts</span>
            <Bell className="h-5 w-5 text-au-red" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-au-navy">{unreadCount}</p>
          <p className="mt-1 text-xs text-slate-500">Real-time notifications →</p>
        </Link>

        <Link to="/student/profile" className="au-card p-5 hover:border-au-navy">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Student Profile</span>
            <User className="h-5 w-5 text-au-navy" />
          </div>
          <p className="mt-2 truncate text-lg font-extrabold text-au-navy">{profile?.roll_number || 'AU'}</p>
          <p className="mt-2 text-xs text-slate-500">Update contact details →</p>
        </Link>
      </div>

      {/* My Bookings & My Sports */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="au-card p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xl font-bold text-au-navy">My Indoor Bookings</h3>
            <Link to="/student/my-bookings" className="text-xs font-bold text-au-red hover:underline">
              View All →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.bookings.length === 0 ? (
              <p className="text-sm text-slate-500">No bookings yet. Reserve Badminton, TT, Chess, or Carroms slots instantly.</p>
            ) : (
              data.bookings.slice(0, 4).map((b) => (
                <div key={b.id} className="flex items-center justify-between rounded-xl bg-au-grey p-3.5 text-xs">
                  <div>
                    <p className="font-bold text-au-navy">{b.facility_name}</p>
                    <p className="text-slate-500">
                      {b.booking_date} • {b.start_time} - {b.end_time} • ID: <strong>{b.booking_code}</strong>
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${
                      b.status === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : b.status === 'cancelled'
                        ? 'bg-red-100 text-au-red'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="au-card p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xl font-bold text-au-navy">Registered Sports & Status</h3>
            <Link to="/student/register-sport" className="text-xs font-bold text-au-red hover:underline">
              + Register New
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.registrations.length === 0 ? (
              <p className="text-sm text-slate-500">You have not registered for any sports yet.</p>
            ) : (
              data.registrations.slice(0, 4).map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl bg-au-grey p-3.5 text-xs">
                  <div>
                    <p className="font-bold text-au-navy">{r.sport_name}</p>
                    <p className="text-slate-500">
                      {r.tournament_name || 'General University Sports'} • {r.playing_position || 'Participant'}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${
                      r.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : r.status === 'rejected'
                        ? 'bg-red-100 text-au-red'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Live Scores & Indoor Availability */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-heading text-xl font-bold text-au-navy">
              <Radio className="h-4 w-4 text-au-red live-pulse" /> Live University Scores (Demo)
            </h3>
            <Link to="/live-scores" className="text-xs font-bold text-au-red hover:underline">
              Open Live Center →
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {data.liveMatches.slice(0, 2).map((m) => (
              <LiveMatchCard key={m.id} match={m} />
            ))}
          </div>
        </div>

        <div className="au-card p-5 lg:col-span-4">
          <h3 className="font-heading text-lg font-bold text-au-navy">Indoor Facilities</h3>
          <p className="mt-1 text-xs text-slate-500">Instant confirmation when green slots are open.</p>
          <div className="mt-4 space-y-2.5">
            {data.facilities.map((f) => (
              <Link
                key={f.id}
                to={`/student/book-facility?facilityId=${f.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs transition hover:border-au-navy hover:bg-au-grey"
              >
                <div>
                  <p className="font-bold text-au-navy">{f.name}</p>
                  <p className="text-slate-500">{f.opening_time} – {f.closing_time}</p>
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
