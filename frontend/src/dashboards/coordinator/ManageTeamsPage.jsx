import React, { useEffect, useState } from 'react';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageTeamsPage() {
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [sports, setSports] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const [teamForm, setTeamForm] = useState({
    sport_id: '',
    department_id: '',
    name: '',
    short_code: '',
    captain_name: '',
    coach_name: '',
    logo_color: '#252F4D',
  });

  const [playerForm, setPlayerForm] = useState({
    team_id: '',
    player_name: '',
    roll_number: '',
    jersey_number: '',
    position: '',
    is_captain: false,
  });

  const load = async () => {
    try {
      const [tmRes, spRes, depRes] = await Promise.all([
        api.get('/sports/teams/all'),
        api.get('/sports'),
        api.get('/public/departments'),
      ]);
      const tmList = tmRes.data.teams || [];
      setTeams(tmList);
      setPlayers(tmRes.data.players || []);
      setSports(spRes.data.sports || []);
      setDepartments(depRes.data.departments || []);

      if (!teamForm.sport_id && spRes.data.sports?.[0]) {
        setTeamForm((p) => ({ ...p, sport_id: String(spRes.data.sports[0].id) }));
      }
      if (!teamForm.department_id && depRes.data.departments?.[0]) {
        setTeamForm((p) => ({ ...p, department_id: String(depRes.data.departments[0].id) }));
      }
      if (!playerForm.team_id && tmList[0]) {
        setPlayerForm((p) => ({ ...p, team_id: String(tmList[0].id) }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sports/teams', teamForm);
      toast.success('Team created.');
      setTeamForm((p) => ({ ...p, name: '', short_code: '', captain_name: '', coach_name: '' }));
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create team.');
    }
  };

  const handleAddPlayer = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/sports/teams/${playerForm.team_id}/players`, playerForm);
      toast.success('Player added to roster.');
      setPlayerForm((p) => ({ ...p, player_name: '', roll_number: '', jersey_number: '', position: '', is_captain: false }));
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add player.');
    }
  };

  const handleDeleteTeam = async (id) => {
    await api.delete(`/sports/teams/${id}`);
    toast.info('Team removed.');
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-au-navy">Manage Teams & Players</h2>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleCreateTeam} className="au-card space-y-3 p-6">
          <h3 className="font-heading text-lg font-bold text-au-navy">Create New Team</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="au-label">Sport</label>
              <select value={teamForm.sport_id} onChange={(e) => setTeamForm({ ...teamForm, sport_id: e.target.value })} className="au-input">
                {sports.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="au-label">Department</label>
              <select value={teamForm.department_id} onChange={(e) => setTeamForm({ ...teamForm, department_id: e.target.value })} className="au-input">
                {departments.map((d) => <option key={d.id} value={d.id}>{d.code}</option>)}
              </select>
            </div>
            <div>
              <label className="au-label">Team Name</label>
              <input required value={teamForm.name} onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })} className="au-input" />
            </div>
            <div>
              <label className="au-label">Short Code</label>
              <input required maxLength={10} value={teamForm.short_code} onChange={(e) => setTeamForm({ ...teamForm, short_code: e.target.value.toUpperCase() })} className="au-input uppercase" />
            </div>
            <div>
              <label className="au-label">Captain</label>
              <input value={teamForm.captain_name} onChange={(e) => setTeamForm({ ...teamForm, captain_name: e.target.value })} className="au-input" />
            </div>
            <div>
              <label className="au-label">Coach</label>
              <input value={teamForm.coach_name} onChange={(e) => setTeamForm({ ...teamForm, coach_name: e.target.value })} className="au-input" />
            </div>
          </div>
          <button type="submit" className="au-btn-red text-xs">
            <Plus className="h-4 w-4" /> Create Team
          </button>
        </form>

        <form onSubmit={handleAddPlayer} className="au-card space-y-3 p-6">
          <h3 className="font-heading text-lg font-bold text-au-navy">Add Player to Team Roster</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="au-label">Select Team</label>
              <select value={playerForm.team_id} onChange={(e) => setPlayerForm({ ...playerForm, team_id: e.target.value })} className="au-input">
                {teams.map((t) => <option key={t.id} value={t.id}>{t.sport_name} — {t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="au-label">Player Name</label>
              <input required value={playerForm.player_name} onChange={(e) => setPlayerForm({ ...playerForm, player_name: e.target.value })} className="au-input" />
            </div>
            <div>
              <label className="au-label">Roll No.</label>
              <input value={playerForm.roll_number} onChange={(e) => setPlayerForm({ ...playerForm, roll_number: e.target.value.toUpperCase() })} className="au-input uppercase" />
            </div>
            <div>
              <label className="au-label">Jersey #</label>
              <input type="number" value={playerForm.jersey_number} onChange={(e) => setPlayerForm({ ...playerForm, jersey_number: e.target.value })} className="au-input" />
            </div>
            <div>
              <label className="au-label">Position</label>
              <input value={playerForm.position} onChange={(e) => setPlayerForm({ ...playerForm, position: e.target.value })} className="au-input" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-au-navy">
            <input type="checkbox" checked={playerForm.is_captain} onChange={(e) => setPlayerForm({ ...playerForm, is_captain: e.target.checked })} />
            Team Captain
          </label>
          <button type="submit" className="au-btn-navy text-xs">
            <UserPlus className="h-4 w-4" /> Add Player
          </button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {teams.map((t) => {
          const teamRoster = players.filter((p) => p.team_id === t.id);
          return (
            <div key={t.id} className="au-card p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-au-navy px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  {t.sport_name}
                </span>
                <button onClick={() => handleDeleteTeam(t.id)} className="text-slate-400 hover:text-au-red" title="Delete team">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-2 font-heading text-lg font-bold text-au-navy">{t.name} ({t.short_code})</h3>
              <p className="text-xs text-slate-500">Captain: {t.captain_name || 'TBD'} • Dept: {t.department_code || 'AU'}</p>
              <div className="mt-3 space-y-1 border-t border-slate-100 pt-2 text-xs text-slate-600">
                {teamRoster.length === 0 ? (
                  <p className="text-slate-400">No players added yet.</p>
                ) : (
                  teamRoster.map((p) => (
                    <p key={p.id}>
                      #{p.jersey_number || '-'} <strong>{p.player_name}</strong> ({p.position || 'Player'})
                    </p>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
