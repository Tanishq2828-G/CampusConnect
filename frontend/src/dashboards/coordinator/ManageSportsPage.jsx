import React, { useEffect, useState } from 'react';
import { Plus, Edit2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageSportsPage() {
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: 'outdoor',
    description: '',
    rules: '',
    team_size: '11 Players',
    venue_default: '',
  });
  const toast = useToast();

  const load = async () => {
    try {
      const { data } = await api.get('/sports?includeInactive=true');
      setSports(data.sports || []);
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
        await api.put(`/sports/${editingId}`, form);
        toast.success('Sport updated.');
      } else {
        await api.post('/sports', form);
        toast.success('Sport created.');
      }
      setEditingId(null);
      setForm({ name: '', category: 'outdoor', description: '', rules: '', team_size: '11 Players', venue_default: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed.');
    }
  };

  const startEdit = (s) => {
    setEditingId(s.id);
    setForm({
      name: s.name,
      category: s.category,
      description: s.description,
      rules: s.rules,
      team_size: s.team_size,
      venue_default: s.venue_default,
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-au-navy">Manage University Sports</h2>

      <form onSubmit={handleSubmit} className="au-card grid gap-4 p-6 sm:grid-cols-2">
        <h3 className="sm:col-span-2 font-heading text-lg font-bold text-au-navy">
          {editingId ? 'Edit Sport Details' : 'Add New Sport'}
        </h3>
        <div>
          <label className="au-label">Sport Name</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="au-input">
            <option value="outdoor">Outdoor</option>
            <option value="indoor">Indoor</option>
          </select>
        </div>
        <div>
          <label className="au-label">Team Size Label</label>
          <input required value={form.team_size} onChange={(e) => setForm({ ...form, team_size: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">Default Venue</label>
          <input required value={form.venue_default} onChange={(e) => setForm({ ...form, venue_default: e.target.value })} className="au-input" />
        </div>
        <div className="sm:col-span-2">
          <label className="au-label">Description</label>
          <textarea rows={2} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="au-input" />
        </div>
        <div className="sm:col-span-2">
          <label className="au-label">Rules & Information</label>
          <textarea rows={2} required value={form.rules} onChange={(e) => setForm({ ...form, rules: e.target.value })} className="au-input" />
        </div>
        <div className="sm:col-span-2 flex gap-2">
          <button type="submit" className="au-btn-red text-xs">
            <Plus className="h-4 w-4" /> {editingId ? 'Save Changes' : 'Add Sport'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ name: '', category: 'outdoor', description: '', rules: '', team_size: '11 Players', venue_default: '' });
              }}
              className="au-btn-outline text-xs"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sports.map((s) => (
          <div key={s.id} className="au-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-au-navy px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  {s.category}
                </span>
                <button onClick={() => startEdit(s)} className="inline-flex items-center gap-1 text-xs font-bold text-au-red hover:underline">
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </button>
              </div>
              <h3 className="mt-2 font-heading text-lg font-bold text-au-navy">{s.name}</h3>
              <p className="mt-1 text-xs text-slate-600 line-clamp-2">{s.description}</p>
              <p className="mt-2 text-xs text-slate-400">{s.venue_default}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
