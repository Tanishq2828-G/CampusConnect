import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Trophy, Calendar, Megaphone } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/faculty')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const regs = data?.departmentRegistrations || [];
  const teams = data?.departmentTeams || [];
  const matches = data?.upcomingMatches || [];
  const announcements = data?.announcements || [];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-au-navy p-6 text-white shadow-card sm:p-8">
        <span className="rounded-full bg-au-red px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          Faculty Sports Mentor Portal
        </span>
        <h2 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
          Welcome, {user?.full_name}
        </h2>
        <p className="mt-1 text-sm text-slate-200">
          Department: <strong>{user?.department_name || user?.department_code || 'All Departments'}</strong> • Monitor student participation, department squads, and match schedules.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/faculty/participation" className="au-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Dept. Registrations</span>
            <Users className="h-5 w-5 text-au-red" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-au-navy">{regs.length}</p>
        </Link>
        <Link to="/faculty/activities" className="au-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Department Teams</span>
            <Trophy className="h-5 w-5 text-au-navy" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-au-navy">{teams.length}</p>
        </Link>
        <Link to="/faculty/activities" className="au-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Upcoming Matches</span>
            <Calendar className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-au-navy">{matches.length}</p>
        </Link>
        <Link to="/faculty/announcements" className="au-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Announcements</span>
            <Megaphone className="h-5 w-5 text-au-red" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-au-navy">{announcements.length}</p>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="au-card p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xl font-bold text-au-navy">Department Student Participation</h3>
            <Link to="/faculty/participation" className="text-xs font-bold text-au-red hover:underline">
              Full Report →
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {regs.slice(0, 5).map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-xl bg-au-grey p-3 text-xs">
                <div>
                  <p className="font-bold text-au-navy">{r.full_name} ({r.roll_number})</p>
                  <p className="text-slate-500">{r.sport_name} • Year {r.year_of_study} Sec {r.section}</p>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-bold uppercase text-au-navy">{r.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="au-card p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xl font-bold text-au-navy">Recent Sports Announcements</h3>
            <Link to="/faculty/announcements" className="text-xs font-bold text-au-red hover:underline">
              View All →
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {announcements.slice(0, 4).map((a) => (
              <div key={a.id} className="rounded-xl bg-au-grey p-3 text-xs">
                <p className="font-bold text-au-navy">{a.title}</p>
                <p className="mt-1 text-slate-600 line-clamp-2">{a.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
