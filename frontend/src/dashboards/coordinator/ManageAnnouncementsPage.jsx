import React, { useEffect, useState } from 'react';
import { Megaphone, Trash2, Upload } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Tournament');
  const [targetAudience, setTargetAudience] = useState('all');
  const [isPinned, setIsPinned] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const toast = useToast();

  const load = async () => {
    try {
      const { data } = await api.get('/announcements');
      setAnnouncements(data.announcements || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePublish = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append('category', category);
      fd.append('target_audience', targetAudience);
      fd.append('is_pinned', isPinned ? 'true' : '');
      if (imageFile) fd.append('image', imageFile);

      await api.post('/announcements', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Announcement published & notifications delivered in real time!');
      setTitle('');
      setDescription('');
      setImageFile(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish announcement.');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/announcements/${id}`);
    toast.info('Announcement deleted.');
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-au-navy">Publish Sports Announcements</h2>

      <form onSubmit={handlePublish} className="au-card grid gap-4 p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="au-label">Announcement Title</label>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Cricket Tournament Registration Open" className="au-input" />
        </div>
        <div>
          <label className="au-label">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="au-input">
            <option value="Tournament">Tournament</option>
            <option value="Registration">Registration</option>
            <option value="Match Update">Match Update</option>
            <option value="Facility Maintenance">Facility Maintenance</option>
            <option value="Results">Results</option>
            <option value="General">General</option>
          </select>
        </div>
        <div>
          <label className="au-label">Target Audience</label>
          <select value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} className="au-input">
            <option value="all">All Campus Users</option>
            <option value="students">Students Only</option>
            <option value="faculty">Faculty Only</option>
            <option value="coordinators">Coordinators</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="au-label">Description</label>
          <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} className="au-input" />
        </div>
        <div>
          <label className="au-label">Poster / Circular Image (Optional)</label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3.5 py-2 text-xs text-slate-600 hover:bg-au-grey">
            <Upload className="h-4 w-4 text-au-navy" />
            <span>{imageFile ? imageFile.name : 'Choose image file...'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          </label>
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2 text-xs font-bold text-au-navy">
            <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} />
            Pin Announcement to Top
          </label>
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className="au-btn-red text-xs">
            <Megaphone className="h-4 w-4" /> Publish & Notify Users
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {announcements.map((a) => (
          <div key={a.id} className="au-card flex items-start justify-between gap-4 p-5">
            <div>
              <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-au-red">
                {a.category} • {a.target_audience}
              </span>
              <h3 className="mt-2 font-heading text-lg font-bold text-au-navy">{a.title}</h3>
              <p className="mt-1 text-xs text-slate-600">{a.description}</p>
            </div>
            <button onClick={() => handleDelete(a.id)} className="text-slate-400 hover:text-au-red">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
