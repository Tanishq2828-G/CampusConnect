import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function FacultyParticipationPage() {
  const [regs, setRegs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/faculty')
      .then((res) => setRegs(res.data.departmentRegistrations || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = regs.filter((r) =>
    `${r.full_name} ${r.roll_number} ${r.sport_name}`.toLowerCase().includes(search.toLowerCase())
  );

  const exportCsv = () => {
    const header = 'Roll Number,Student Name,Sport,Tournament,Year,Section,Position,Status\n';
    const rows = filtered
      .map((r) => `"${r.roll_number}","${r.full_name}","${r.sport_name}","${r.tournament_name || 'General'}",${r.year_of_study},"${r.section}","${r.playing_position || '-'}","${r.status}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'department-sports-participation.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-au-navy">Student Participation Reports</h2>
          <p className="text-sm text-slate-500">Verify student involvement in university sports and tournaments.</p>
        </div>
        <button onClick={exportCsv} className="au-btn-navy text-xs">
          <Download className="h-4 w-4" /> Export CSV Report
        </button>
      </div>

      <div className="au-card p-5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student name, roll number, or sport..."
          className="au-input mb-4 max-w-md"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-au-grey text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Roll No.</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Sport</th>
                <th className="px-4 py-3">Year / Sec</th>
                <th className="px-4 py-3">Position</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-bold text-au-navy">{r.roll_number}</td>
                  <td className="px-4 py-3">{r.full_name}</td>
                  <td className="px-4 py-3 font-semibold text-au-red">{r.sport_name}</td>
                  <td className="px-4 py-3">Y{r.year_of_study} - {r.section}</td>
                  <td className="px-4 py-3">{r.playing_position || '-'}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-au-grey px-2.5 py-0.5 text-xs font-bold uppercase text-au-navy">
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
