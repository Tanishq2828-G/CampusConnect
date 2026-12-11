import React, { useEffect, useState } from 'react';
import { Check, X, Lock } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageRegistrationsPage() {
  const [regs, setRegs] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const load = async () => {
    try {
      const { data } = await api.get('/registrations');
      setRegs(data.registrations || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/registrations/${id}/status`, {
        status,
        remarks: `Reviewed by Coordinator (${status})`,
      });
      toast.success(`Registration marked as ${status}. Student notified.`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  if (loading) return <LoadingSpinner />;

  const filtered = filter === 'all' ? regs : regs.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-au-navy">Student Sports Registrations</h2>
          <p className="text-sm text-slate-500">Approve, reject, or close student applications across all 9 sports.</p>
        </div>
        <div className="flex gap-2">
          {['all', 'pending', 'approved', 'rejected', 'closed'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize ${
                filter === st ? 'bg-au-red text-white' : 'bg-white text-au-navy'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="au-card overflow-x-auto p-5">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-au-grey uppercase text-slate-600">
            <tr>
              <th className="px-3 py-3">Student</th>
              <th className="px-3 py-3">Roll No. & Dept</th>
              <th className="px-3 py-3">Sport / Tournament</th>
              <th className="px-3 py-3">Position</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r) => (
              <tr key={r.id}>
                <td className="px-3 py-3">
                  <p className="font-bold text-au-navy">{r.full_name}</p>
                  <p className="text-slate-400">{r.email} • {r.mobile}</p>
                </td>
                <td className="px-3 py-3">
                  <strong>{r.roll_number}</strong> • {r.department_code} Y{r.year_of_study}-{r.section}
                </td>
                <td className="px-3 py-3">
                  <p className="font-bold text-au-red">{r.sport_name}</p>
                  <p className="text-slate-500">{r.tournament_name || 'General Sport'}</p>
                </td>
                <td className="px-3 py-3">{r.playing_position || '-'}</td>
                <td className="px-3 py-3">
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
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => updateStatus(r.id, 'approved')}
                      className="rounded-lg bg-emerald-100 p-1.5 text-emerald-700 hover:bg-emerald-200"
                      title="Approve"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => updateStatus(r.id, 'rejected')}
                      className="rounded-lg bg-red-100 p-1.5 text-au-red hover:bg-red-200"
                      title="Reject"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => updateStatus(r.id, 'closed')}
                      className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200"
                      title="Close"
                    >
                      <Lock className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
