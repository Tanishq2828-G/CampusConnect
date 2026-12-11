import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Trophy } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageTournamentsPage() {
  const [tournaments, setTournaments] = useState([]);
  const [sports, setSports] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const toast = useToast();

  const emptyForm = {
    sport_id: '',
    name: '',
    season: '2026',
    description: '',
    format: 'Knockout & League',
    start_date: new Date().toISOString().slice(0, 10),
    end_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    registration_deadline: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    venue: '',
    max_teams: 16,
    status: 'published',
    winner_team_id: '',
    runner_up_team_id: '',
    result_notes: '',
  };
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try {
      const [trRes, spRes, tmRes] = await Promise.all([
        api.get('/tournaments?includeDraft=true'),
        api.get('/sports'),
        api.get('/sports/teams/all'),
      ]);
      setTournaments(trRes.data.tournaments || []);
      setSports(spRes.data.sports || []);
      setTeams(tmRes.data.teams || []);
      if (!form.sport_id && spRes.data.sports?.[0]) {
        setForm((p) => ({ ...p, sport_id: String(spRes.data.sports[0].id), venue: spRes.data.sports[0].venue_default }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/tournaments/${editingId}`, form);
        toast.success('Tournament updated & published.');
      } else {
        await api.post('/tournaments', form);
        toast.success('Tournament created & published.');
      }
      setEditingId(null);
      setForm({ ...emptyForm, sport_id: sports[0] ? String(sports[0].id) : '', venue: sports[0]?.venue_default || '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save tournament.');
    }
  };

  const startEdit = (t) => {
    setEditingId(t.id);
    setForm({
      sport_id: String(t.sport_id),
      name: t.name,
      season: t.season,
      description: t.description || '',
      format: t.format,
      start_date: t.start_date,
      end_date: t.end_date,
      registration_deadline: t.registration_deadline || '',
      venue: t.venue,
      max_teams: t.max_teams,
      status: t.status,
      winner_team_id: t.winner_team_id ? String(t.winner_team_id) : '',
      runner_up_team_id: t.runner_up_team_id ? String(t.runner_up_team_id) : '',
      result_notes: t.result_notes || '',
    });
  };

  const handleDelete = async (id) => {
    await api.delete(`/tournaments/${id}`);
    toast.info('Tournament deleted.');
    load();
  };

  if (loading) return <LoadingSpinner />;

  const sportTeams = teams.filter((tm) => String(tm.sport_id) === String(form.sport_id));

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-au-navy">Tournament Management</h2>

      <form onSubmit={handleSubmit} className="au-card grid gap-4 p-6 sm:grid-cols-3">
        <h3 className="sm:col-span-3 font-heading text-lg font-bold text-au-navy">
          {editingId ? 'Edit Tournament & Results' : 'Create & Publish Tournament'}
        </h3>
        <div>
          <label className="au-label">Sport</label>
          <select value={form.sport_id} onChange={(e) => setForm({ ...form, sport_id: e.target.value })} className="au-input">
            {sports.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="au-label">Tournament Title</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">Start Date</label>
          <input type="date" required value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">End Date</label>
          <input type="date" required value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">Reg. Deadline</label>
          <input type="date" value={form.registration_deadline} onChange={(e) => setForm({ ...form, registration_deadline: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">Venue</label>
          <input required value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">Format</label>
          <input value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="au-input">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {editingId && (
          <>
            <div>
              <label className="au-label">Winner Team (Final Result)</label>
              <select value={form.winner_team_id} onChange={(e) => setForm({ ...form, winner_team_id: e.target.value })} className="au-input">
                <option value="">Not decided</option>
                {sportTeams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="au-label">Runner-Up Team</label>
              <select value={form.runner_up_team_id} onChange={(e) => setForm({ ...form, runner_up_team_id: e.target.value })} className="au-input">
                <option value="">Not decided</option>
                {sportTeams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="au-label">Final Result Summary</label>
              <input value={form.result_notes} onChange={(e) => setForm({ ...form, result_notes: e.target.value })} className="au-input" />
            </div>
          </>
        )}

        <div className="sm:col-span-3">
          <label className="au-label">Description</label>
          <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="au-input" />
        </div>

        <div className="sm:col-span-3 flex gap-2">
          <button type="submit" className="au-btn-red text-xs">
            <Plus className="h-4 w-4" /> {editingId ? 'Save Tournament' : 'Create & Publish Tournament'}
          </button>
          {editingId && (
            <button type="button" onClick={() => setEditingId(null)} className="au-btn-outline text-xs">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {tournaments.map((t) => (
          <div key={t.id} className="au-card p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-au-navy px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                {t.sport_name} • {t.status}
              </span>
              <div className="flex gap-2">
                <button onClick={() => startEdit(t)} className="text-au-navy hover:text-au-red" title="Edit">
                  <Edit2 className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(t.id)} className="text-slate-400 hover:text-au-red" title="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <h3 className="mt-2 font-heading text-lg font-bold text-au-navy">{t.name}</h3>
            <p className="mt-1 text-xs text-slate-500">{t.start_date} to {t.end_date} • {t.venue}</p>
            {t.winner_team_name && (
              <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                <Trophy className="h-3.5 w-3.5" /> Winner: {t.winner_team_name}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
