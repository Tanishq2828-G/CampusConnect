import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Trophy, CalendarCheck, ShieldCheck, Building2, Image as ImageIcon, Settings, ClipboardCheck } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setStats(res.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const kpis = [
    { label: 'Total Students', val: stats?.totalStudents ?? 0, icon: Users },
    { label: 'Total Faculty', val: stats?.totalFaculty ?? 0, icon: Users },
    { label: 'Total Sports', val: stats?.totalSports ?? 0, icon: Trophy },
    { label: 'Tournaments', val: stats?.totalTournaments ?? 0, icon: Trophy },
    { label: 'Matches', val: stats?.totalMatches ?? 0, icon: CalendarCheck },
    { label: 'Indoor Bookings', val: stats?.totalBookings ?? 0, icon: Building2 },
    { label: 'Active Users', val: stats?.activeUsers ?? 0, icon: ShieldCheck },
    { label: 'Pending Regs', val: stats?.pendingRegistrations ?? 0, icon: ClipboardCheck },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-au-navy p-6 text-white shadow-card sm:p-8">
        <span className="rounded-full bg-au-red px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          University System Administrator
        </span>
        <h2 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
          CampusConnect Administration Console
        </h2>
        <p className="mt-1 text-sm text-slate-200">
          Manage user accounts, role permissions, promotional posters, system configuration, and security audit logs.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="au-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-500">{k.label}</span>
                <Icon className="h-5 w-5 text-au-red" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-au-navy">{k.val}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { to: '/admin/users', icon: Users, title: 'User & Role Control', desc: 'Create users, assign 5 roles, activate or suspend accounts.' },
          { to: '/admin/posters', icon: ImageIcon, title: 'Ambassador Posters', desc: 'Upload & manage Vijay Deverakonda Sports Fest posters.' },
          { to: '/admin/settings', icon: Settings, title: 'System Configuration', desc: 'Configure booking windows, cutoffs, and registration toggles.' },
          { to: '/admin/audit-logs', icon: ShieldCheck, title: 'Security Audit Logs', desc: 'Inspect database-persisted administrative actions.' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.to} to={card.to} className="au-card p-5 hover:-translate-y-0.5 hover:border-au-navy hover:shadow-card-hover">
              <Icon className="h-6 w-6 text-au-red" />
              <h3 className="mt-3 font-heading text-lg font-bold text-au-navy">{card.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{card.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
