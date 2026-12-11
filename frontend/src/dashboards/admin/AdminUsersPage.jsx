import React, { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'student',
    phone: '',
    department_id: '',
    roll_number: '',
  });

  const load = async () => {
    try {
      const [uRes, dRes] = await Promise.all([api.get('/admin/users'), api.get('/public/departments')]);
      setUsers(uRes.data.users || []);
      setDepartments(dRes.data.departments || []);
      if (!form.department_id && dRes.data.departments?.[0]) {
        setForm((p) => ({ ...p, department_id: String(dRes.data.departments[0].id) }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', form);
      toast.success('User created successfully.');
      setForm((p) => ({ ...p, full_name: '', email: '', password: '', phone: '', roll_number: '' }));
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user.');
    }
  };

  const updateUser = async (id, patch) => {
    try {
      await api.patch(`/admin/users/${id}`, patch);
      toast.success('User role/status updated.');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-au-navy">User & Role Management</h2>

      <form onSubmit={handleCreate} className="au-card grid gap-4 p-6 sm:grid-cols-3">
        <h3 className="sm:col-span-3 font-heading text-lg font-bold text-au-navy">Create New University User</h3>
        <div>
          <label className="au-label">Full Name</label>
          <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">Email</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">Password</label>
          <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="au-input" />
        </div>
        <div>
          <label className="au-label">Role</label>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="au-input">
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="coordinator">Sports Coordinator</option>
            <option value="admin">Administrator</option>
            <option value="director">Sports Director</option>
          </select>
        </div>
        <div>
          <label className="au-label">Department</label>
          <select value={form.department_id} onChange={(e) => setForm({ ...form, department_id: e.target.value })} className="au-input">
            {departments.map((d) => <option key={d.id} value={d.id}>{d.code} – {d.name}</option>)}
          </select>
        </div>
        <div>
          <label className="au-label">Roll / Employee ID (Optional)</label>
          <input value={form.roll_number} onChange={(e) => setForm({ ...form, roll_number: e.target.value })} className="au-input" />
        </div>
        <div className="sm:col-span-3">
          <button type="submit" className="au-btn-red text-xs">
            <UserPlus className="h-4 w-4" /> Create User
          </button>
        </div>
      </form>

      <div className="au-card overflow-x-auto p-5">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-au-grey uppercase text-slate-600">
            <tr>
              <th className="px-3 py-3">Name & Email</th>
              <th className="px-3 py-3">Dept / ID</th>
              <th className="px-3 py-3">Role Assignment</th>
              <th className="px-3 py-3">Account Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-3 py-3">
                  <p className="font-bold text-au-navy">{u.full_name}</p>
                  <p className="text-slate-400">{u.email}</p>
                </td>
                <td className="px-3 py-3">
                  {u.department_code || 'AU'} {u.roll_number ? `• ${u.roll_number}` : u.employee_id ? `• ${u.employee_id}` : ''}
                </td>
                <td className="px-3 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => updateUser(u.id, { role: e.target.value })}
                    className="rounded-lg border border-slate-300 px-2 py-1 font-bold uppercase text-au-navy"
                  >
                    <option value="student">student</option>
                    <option value="faculty">faculty</option>
                    <option value="coordinator">coordinator</option>
                    <option value="admin">admin</option>
                    <option value="director">director</option>
                  </select>
                </td>
                <td className="px-3 py-3">
                  <button
                    onClick={() => updateUser(u.id, { is_active: !u.is_active })}
                    className={`rounded-full px-3 py-1 font-bold uppercase ${
                      u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-au-red'
                    }`}
                  >
                    {u.is_active ? 'Active' : 'Suspended'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
