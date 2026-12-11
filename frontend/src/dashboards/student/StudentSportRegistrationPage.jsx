import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function StudentSportRegistrationPage() {
  const [searchParams] = useSearchParams();
  const { user, profile } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [sports, setSports] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    sport_id: '',
    tournament_id: searchParams.get('tournamentId') || '',
    full_name: user?.full_name || '',
    roll_number: profile?.roll_number || '',
    email: user?.email || '',
    mobile: user?.phone || '',
    department_id: String(profile?.department_id || user?.department_id || ''),
    year_of_study: String(profile?.year_of_study || 1),
    section: profile?.section || 'A',
    gender: profile?.gender || 'Male',
    playing_position: '',
  });

  useEffect(() => {
    Promise.all([api.get('/sports'), api.get('/tournaments'), api.get('/public/departments')])
      .then(([spRes, trRes, depRes]) => {
        const spList = spRes.data.sports || [];
        setSports(spList);
        setTournaments(trRes.data.tournaments || []);
        setDepartments(depRes.data.departments || []);

        const slugParam = searchParams.get('sport');
        const matched = spList.find((s) => s.slug === slugParam);
        setForm((prev) => ({
          ...prev,
          sport_id: matched ? String(matched.id) : spList[0] ? String(spList[0].id) : '',
          department_id: prev.department_id || (depRes.data.departments?.[0] ? String(depRes.data.departments[0].id) : ''),
        }));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filteredTournaments = tournaments.filter(
    (t) => String(t.sport_id) === String(form.sport_id) && t.status !== 'completed' && t.status !== 'cancelled'
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/registrations', {
        ...form,
        sport_id: Number(form.sport_id),
        tournament_id: form.tournament_id ? Number(form.tournament_id) : null,
        department_id: Number(form.department_id),
        year_of_study: Number(form.year_of_study),
      });
      toast.success(res.data.message);
      navigate('/student/my-sports');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="au-card p-6 sm:p-8">
        <span className="rounded-full bg-au-red/10 px-3 py-1 text-xs font-bold uppercase text-au-red">
          Student Participation Form
        </span>
        <h2 className="mt-2 font-heading text-2xl font-bold text-au-navy">
          Sports & Tournament Registration
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Duplicate registrations for the same sport or tournament activity are automatically blocked.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="au-label">Select Sport</label>
            <select
              required
              value={form.sport_id}
              onChange={(e) => setForm({ ...form, sport_id: e.target.value, tournament_id: '' })}
              className="au-input"
            >
              {sports.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.category.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="au-label">Tournament (Optional)</label>
            <select
              value={form.tournament_id}
              onChange={(e) => setForm({ ...form, tournament_id: e.target.value })}
              className="au-input"
            >
              <option value="">General University Sports Registration</option>
              {filteredTournaments.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="au-label">Full Name</label>
            <input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="au-input"
            />
          </div>

          <div>
            <label className="au-label">University Student ID</label>
            <input
              required
              value={form.roll_number}
              onChange={(e) => setForm({ ...form, roll_number: e.target.value.toUpperCase() })}
              className="au-input uppercase"
            />
          </div>

          <div>
            <label className="au-label">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="au-input"
            />
          </div>

          <div>
            <label className="au-label">Mobile Number</label>
            <input
              required
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              className="au-input"
            />
          </div>

          <div>
            <label className="au-label">Department</label>
            <select
              value={form.department_id}
              onChange={(e) => setForm({ ...form, department_id: e.target.value })}
              className="au-input"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} – {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="au-label">Year of Study</label>
              <select
                value={form.year_of_study}
                onChange={(e) => setForm({ ...form, year_of_study: e.target.value })}
                className="au-input"
              >
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>
            <div>
              <label className="au-label">Section</label>
              <input
                required
                value={form.section}
                onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })}
                className="au-input uppercase"
              />
            </div>
          </div>

          <div>
            <label className="au-label">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="au-input"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="au-label">Playing Position / Category</label>
            <input
              value={form.playing_position}
              onChange={(e) => setForm({ ...form, playing_position: e.target.value })}
              placeholder="e.g. All-Rounder, Raider, Men Singles"
              className="au-input"
            />
          </div>

          <div className="sm:col-span-2 pt-2">
            <button type="submit" disabled={submitting} className="au-btn-red w-full py-3">
              <ClipboardCheck className="h-4 w-4" />
              {submitting ? 'Submitting Registration...' : 'Submit Sports Registration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
