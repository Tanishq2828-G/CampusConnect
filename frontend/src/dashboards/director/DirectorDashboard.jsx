import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Award, BarChart3, Download, Medal } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const COLORS = ['#252F4D', '#C82035', '#1E40AF', '#047857', '#D97706', '#6D28D9'];

export default function DirectorDashboard({ section = 'overview' }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/director')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const deptData = data?.departmentParticipation || [];
  const sportData = data?.sportParticipation || [];
  const facData = data?.facilityUtilization || [];
  const matchStats = data?.matchStats || [];
  const tournStats = data?.tournamentStats || [];
  const achievements = data?.achievements || [];

  const exportFullReport = () => {
    const lines = [
      'SECTION,ITEM,METRIC',
      ...deptData.map((d) => `Department,${d.department},${d.registrations}`),
      ...sportData.map((s) => `Sport,${s.sport},${s.registrations}`),
      ...facData.map((f) => `Facility,${f.facility},${f.confirmed_bookings || 0}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'anurag-university-sports-analytics.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-au-navy p-6 text-white shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-au-red px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
              University-Wide Sports Analytics
            </span>
            <h2 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
              Sports Director Executive Dashboard
            </h2>
            <p className="mt-1 text-sm text-slate-200">
              Comprehensive insights into department participation, sport trends, facility utilization, and student achievements.
            </p>
          </div>
          <button onClick={exportFullReport} className="au-btn-red text-xs">
            <Download className="h-4 w-4" /> Download University Report
          </button>
        </div>
      </div>

      {/* Charts */}
      {(section === 'overview' || section === 'analytics' || section === 'departments') && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="au-card p-6">
            <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-au-navy">
              <BarChart3 className="h-5 w-5 text-au-red" />
              Department-wise Sports Participation
            </h3>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="department" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="registrations" fill="#252F4D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="au-card p-6">
            <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-au-navy">
              <Award className="h-5 w-5 text-au-red" />
              Sport-wise Participation Distribution
            </h3>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sportData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis dataKey="sport" type="category" width={90} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="registrations" fill="#C82035" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tournament & Match Stats + Facility Utilization */}
      {(section === 'overview' || section === 'tournaments' || section === 'facilities' || section === 'analytics') && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="au-card p-6 lg:col-span-5">
            <h3 className="font-heading text-lg font-bold text-au-navy">Match & Tournament Breakdown</h3>
            <div className="mt-4 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={matchStats.map((m) => ({ name: m.status.toUpperCase(), value: Number(m.count) }))}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {matchStats.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {tournStats.map((t) => (
                <span key={t.status} className="rounded-full bg-au-grey px-3 py-1 font-bold text-au-navy capitalize">
                  Tournaments {t.status}: {t.count}
                </span>
              ))}
            </div>
          </div>

          <div className="au-card p-6 lg:col-span-7">
            <h3 className="font-heading text-lg font-bold text-au-navy">Indoor Facility Utilization</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-au-grey uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5">Facility</th>
                    <th className="px-3 py-2.5">Sport</th>
                    <th className="px-3 py-2.5">Confirmed</th>
                    <th className="px-3 py-2.5">Cancelled</th>
                    <th className="px-3 py-2.5">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {facData.map((f) => (
                    <tr key={f.facility}>
                      <td className="px-3 py-2.5 font-bold text-au-navy">{f.facility}</td>
                      <td className="px-3 py-2.5">{f.sport_name}</td>
                      <td className="px-3 py-2.5 font-bold text-emerald-700">{f.confirmed_bookings || 0}</td>
                      <td className="px-3 py-2.5 text-au-red">{f.cancelled_bookings || 0}</td>
                      <td className="px-3 py-2.5 font-bold">{f.total_bookings || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Student Achievements */}
      {(section === 'overview' || section === 'achievements') && (
        <div className="au-card p-6">
          <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-au-navy">
            <Medal className="h-5 w-5 text-au-red" />
            Student Sports Achievements & Roll of Honour
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.map((a) => (
              <div key={a.id} className="rounded-2xl bg-au-grey p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-au-navy px-2.5 py-0.5 font-bold text-white">{a.sport_name}</span>
                  <span className="font-bold text-au-red">{a.department_code}</span>
                </div>
                <p className="mt-2 font-heading text-base font-bold text-au-navy">{a.full_name}</p>
                <p className="text-slate-500">Roll No: {a.roll_number}</p>
                <p className="mt-2 font-semibold text-slate-700">{a.achievements}</p>
                <p className="mt-2 text-slate-500">Matches: {a.matches_played} • Wins: {a.wins} • Points: {a.points_scored}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
