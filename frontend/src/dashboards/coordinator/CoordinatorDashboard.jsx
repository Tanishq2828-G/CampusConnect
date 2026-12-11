import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Radio, Trophy, Users, CalendarCheck, Building2, ClipboardCheck, Megaphone } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function CoordinatorDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/matches'),
      api.get('/registrations'),
      api.get('/bookings'),
      api.get('/tournaments?includeDraft=true'),
    ])
      .then(([mRes, rRes, bRes, tRes]) => {
        const matches = mRes.data.matches || [];
        const regs = rRes.data.registrations || [];
        const bookings = bRes.data.bookings || [];
        const tournaments = tRes.data.tournaments || [];
        setStats({
          totalMatches: matches.length,
          liveMatches: matches.filter((m) => m.status === 'live').length,
          upcomingMatches: matches.filter((m) => m.status === 'upcoming').length,
          completedMatches: matches.filter((m) => m.status === 'completed').length,
          registeredStudents: regs.length,
          pendingRegistrations: regs.filter((r) => r.status === 'pending').length,
          indoorBookings: bookings.filter((b) => b.status === 'confirmed').length,
          totalTournaments: tournaments.length,
          recentRegs: regs.slice(0, 5),
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-au-navy p-6 text-white shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-au-red px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
              Sports Coordinator Control Center
            </span>
            <h2 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
              Anurag University Sports Operations
            </h2>
            <p className="mt-1 text-sm text-slate-200">
              Manage tournaments, fixtures, real-time Socket.IO live scores, student registrations, and indoor facilities.
            </p>
          </div>
          <Link to="/coordinator/live-scores" className="au-btn-red text-xs">
            <Radio className="h-4 w-4 live-pulse" /> Open Live Score Controller
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="au-card p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Total Matches</p>
          <p className="mt-2 text-3xl font-extrabold text-au-navy">{stats.totalMatches}</p>
          <p className="mt-1 text-xs text-slate-500">
            Live: <strong className="text-au-red">{stats.liveMatches}</strong> • Upcoming: <strong>{stats.upcomingMatches}</strong> • Done: <strong>{stats.completedMatches}</strong>
          </p>
        </div>
        <div className="au-card p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Registered Students</p>
          <p className="mt-2 text-3xl font-extrabold text-au-navy">{stats.registeredStudents}</p>
          <p className="mt-1 text-xs text-amber-700 font-semibold">
            Pending Review: {stats.pendingRegistrations}
          </p>
        </div>
        <div className="au-card p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Confirmed Indoor Bookings</p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">{stats.indoorBookings}</p>
          <Link to="/coordinator/bookings" className="mt-1 inline-block text-xs font-bold text-au-navy hover:underline">
            Manage Bookings →
          </Link>
        </div>
        <div className="au-card p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Active Tournaments</p>
          <p className="mt-2 text-3xl font-extrabold text-au-navy">{stats.totalTournaments}</p>
          <Link to="/coordinator/tournaments" className="mt-1 inline-block text-xs font-bold text-au-red hover:underline">
            Manage Tournaments →
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { to: '/coordinator/live-scores', icon: Radio, title: 'Live Score Controller', desc: 'Push sport-specific live scores instantly via Socket.IO.' },
          { to: '/coordinator/tournaments', icon: Trophy, title: 'Tournaments & Fixtures', desc: 'Create cups, publish schedules, and enter final winners.' },
          { to: '/coordinator/registrations', icon: ClipboardCheck, title: 'Approve Registrations', desc: 'Review pending student applications across 9 sports.' },
          { to: '/coordinator/facilities', icon: Building2, title: 'Facility Hours & Blocks', desc: 'Configure opening hours, slot duration, and maintenance blocks.' },
          { to: '/coordinator/teams', icon: Users, title: 'Teams & Player Rosters', desc: 'Build departmental squads and assign jersey numbers.' },
          { to: '/coordinator/announcements', icon: Megaphone, title: 'Publish Announcements', desc: 'Send real-time circulars and alerts to students & faculty.' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.to} to={card.to} className="au-card p-5 hover:-translate-y-0.5 hover:border-au-navy hover:shadow-card-hover">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-au-navy/10 text-au-red">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-heading text-lg font-bold text-au-navy">{card.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{card.desc}</p>
            </Link>
          );
        })}
      </div>

      {/* Pending Registrations Snapshot */}
      <div className="au-card p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-xl font-bold text-au-navy">Recent Student Registrations</h3>
          <Link to="/coordinator/registrations" className="text-xs font-bold text-au-red hover:underline">
            Review All →
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-au-grey uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2.5">Student</th>
                <th className="px-3 py-2.5">Roll No.</th>
                <th className="px-3 py-2.5">Sport</th>
                <th className="px-3 py-2.5">Dept</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.recentRegs.map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-2.5 font-bold text-au-navy">{r.full_name}</td>
                  <td className="px-3 py-2.5">{r.roll_number}</td>
                  <td className="px-3 py-2.5">{r.sport_name}</td>
                  <td className="px-3 py-2.5">{r.department_code}</td>
                  <td className="px-3 py-2.5 font-bold uppercase">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
