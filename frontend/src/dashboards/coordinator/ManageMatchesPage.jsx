import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Radio } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageMatchesPage() {
  const [matches, setMatches] = useState([]);
  const [sports, setSports] = useState([]);
  const [teams, setTeams] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const [form, setForm] = useState({
    sport_id: '',
    tournament_id: '',
    team_a_id: '',
    team_b_id: '',
    title: '',
    match_date: new Date().toISOString().slice(0, 10),
    start_time: '15:00',
    venue: '',
    registration_deadline: new Date().toISOString().slice(0, 10),
    status: 'upcoming',
  });

  const load = async () => {
    try {
      const [mRes, spRes, tmRes, trRes] = await Promise.all([
        api.get('/matches'),
        api.get('/sports'),
        api.get('/sports/teams/all'),
        api.get('/tournaments?includeDraft=true'),
      ]);
      const spList = spRes.data.sports || [];
      const tmList = tmRes.data.teams || [];
      setMatches(mRes.data.matches || []);
      setSports(spList);
      setTeams(tmList);
      setTournaments(trRes.data.tournaments || []);

      if (!form.sport_id && spList[0]) {
        const defaultSportId = String(spList[0].id);
        const sTeams = tmList.filter((t) => String(t.sport_id) === defaultSportId);
        setForm((p) => ({
          ...p,
          sport_id: defaultSportId,
          venue: spList[0].venue_default,
          team_a_id: sTeams[0] ? String(sTeams[0].id) : '',
          team_b_id: sTeams[1] ? String(sTeams[1].id) : '',
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const sportTeams = teams.filter((t) => String(t.sport_id) === String(form.sport_id));
  const sportTournaments = tournaments.filter((tr) => String(tr.sport_id) === String(form.sport_id));

  const handleSportChange = (sportId) => {
    const sp = sports.find((s) => String(s.id) === String(sportId));
    const sTeams = teams.filter((t) => String(t.sport_id) === String(sportId));
    setForm((p) => ({
      ...p,
      sport_id: sportId,
      tournament_id: '',
      venue: sp?.venue_default || '',
      team_a_id: sTeams[0] ? String(sTeams[0].id) : '',
      team_b_id: sTeams[1] ? String(sTeams[1].id) : '',
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/matches', form);
      toast.success('Match fixture scheduled.');
      setForm((p) => ({ ...p, title: '' }));
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule match.');
    }
  };

  const changeStatus = async (id, status) => {
    await api.put(`/matches/${id}`, { status });
    toast.success(`Match marked ${status}.`);
    load();
  };

  const handleDelete = async (id) => {
    await api.delete(`/matches/${id}`);
    toast.info('Match deleted.');
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-au-navy">Manage Match Fixtures</h2>

      <form onSubmit={handleCreate} className="au-card grid gap-4 p-6 sm:grid-cols-3">
        <h3 className="sm:col-span-3 font-heading text-lg font-bold text-au-navy">Schedule New Match Fixture</h3>

        <div>
          <label className="au-label">Sport</label>
          <select value={form.sport_id} onChange={(e) => handleSportChange(e.target.value)} className="au-input">
            {sports.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <div>
          <label className="au-label">Tournament (Optional)</label>
          <select value={form.tournament_id} onChange={(e) => setForm({ ...form, tournament_id: e.target.value })} className="au-input">
            <option value="">University Friendly / League</option>
            {sportTournaments.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        <div>
          <label className="au-label">Match Title</label>
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Quarter-Final 2" className="au-input" />
        </div>

        <div>
          <label className="au-label">Team A</label>
          <select required value={form.team_a_id} onChange={(e) => setForm({ ...form, team_a_id: e.target.value })} className="au-input">
            <option value="">Select Team A</option>
            {sportTeams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        <div>
          <label className="au-label">Team B</label>
          <select required value={form.team_b_id} onChange={(e) => setForm({ ...form, team_b_id: e.target.value })} className="au-input">
            <option value="">Select Team B</option>
            {sportTeams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        <div>
          <label className="au-label">Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="au-input">
            <option value="upcoming">Upcoming</option>
            <option value="live">Live</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div>
          <label className="au-label">Match Date</label>
          <input type="date" required value={form.match_date} onChange={(e) => setForm({ ...form, match_date: e.target.value })} className="au-input" />
        </div>

        <div>
          <label className="au-label">Start Time</label>
          <input type="time" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="au-input" />
        </div>

        <div>
          <label className="au-label">Venue</label>
          <input required value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="au-input" />
        </div>

        <div className="sm:col-span-3">
          <button type="submit" className="au-btn-red text-xs">
            <Plus className="h-4 w-4" /> Schedule Match
          </button>
        </div>
      </form>

      <div className="au-card overflow-x-auto p-5">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-au-grey uppercase text-slate-600">
            <tr>
              <th className="px-3 py-3">Sport</th>
              <th className="px-3 py-3">Match</th>
              <th className="px-3 py-3">Date & Venue</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {matches.map((m) => (
              <tr key={m.id}>
                <td className="px-3 py-3 font-bold text-au-red">{m.sport_name}</td>
                <td className="px-3 py-3">
                  <p className="font-bold text-au-navy">{m.title}</p>
                  <p className="text-slate-500">{m.team_a_name} vs {m.team_b_name}</p>
                </td>
                <td className="px-3 py-3">
                  {m.match_date} {m.start_time} • {m.venue}
                </td>
                <td className="px-3 py-3">
                  <select
                    value={m.status}
                    onChange={(e) => changeStatus(m.id, e.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold uppercase"
                  >
                    <option value="upcoming">upcoming</option>
                    <option value="live">live</option>
                    <option value="completed">completed</option>
                    <option value="postponed">postponed</option>
                  </select>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <Link to={`/coordinator/live-scores?matchId=${m.id}`} className="inline-flex items-center gap-1 font-bold text-au-navy hover:text-au-red">
                      <Radio className="h-3.5 w-3.5" /> Score
                    </Link>
                    <button onClick={() => handleDelete(m.id)} className="text-slate-400 hover:text-au-red">
                      <Trash2 className="h-4 w-4" />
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
