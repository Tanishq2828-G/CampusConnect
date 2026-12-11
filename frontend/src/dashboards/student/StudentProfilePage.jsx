import React, { useState } from 'react';
import { Save } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function StudentProfilePage() {
  const { user, profile, refreshUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    year_of_study: String(profile?.year_of_study || 1),
    section: profile?.section || 'A',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/profile', form);
      await refreshUser();
      toast.success('Student profile updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="au-card p-6 sm:p-8">
        <h2 className="font-heading text-2xl font-bold text-au-navy">My Student Profile</h2>
        <p className="mt-1 text-sm text-slate-500">
          Your official Anurag University athletic and academic registration details.
        </p>

        <div className="mt-5 grid gap-4 rounded-2xl bg-au-grey p-4 text-xs sm:grid-cols-3">
          <div>
            <span className="text-slate-500">University Roll No.</span>
            <p className="font-bold text-au-navy">{profile?.roll_number || 'N/A'}</p>
          </div>
          <div>
            <span className="text-slate-500">Department</span>
            <p className="font-bold text-au-navy">{profile?.department_name || user?.department_name || 'CSE'}</p>
          </div>
          <div>
            <span className="text-slate-500">University Email</span>
            <p className="font-bold text-au-navy truncate">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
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
            <label className="au-label">Mobile Number</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="au-input"
            />
          </div>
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
              maxLength={5}
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value.toUpperCase() })}
              className="au-input uppercase"
            />
          </div>
          <div className="sm:col-span-2 pt-2">
            <button type="submit" disabled={saving} className="au-btn-red">
              <Save className="h-4 w-4" />
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
