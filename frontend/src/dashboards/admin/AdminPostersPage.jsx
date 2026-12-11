import React, { useEffect, useState } from 'react';
import { Upload, Trash2, Plus } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminPostersPage() {
  const [posters, setPosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [tagline, setTagline] = useState('WHERE CHAMPIONS ARE MADE');
  const [ambassadorName, setAmbassadorName] = useState('Vijay Deverakonda');
  const [themeVariant, setThemeVariant] = useState('navy-red');
  const [imageFile, setImageFile] = useState(null);
  const toast = useToast();

  const load = async () => {
    try {
      const { data } = await api.get('/admin/posters');
      setPosters(data.posters || []);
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
      const fd = new FormData();
      fd.append('title', title);
      fd.append('subtitle', subtitle);
      fd.append('tagline', tagline);
      fd.append('ambassador_name', ambassadorName);
      fd.append('theme_variant', themeVariant);
      if (imageFile) fd.append('image', imageFile);

      await api.post('/admin/posters', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Promotional poster added!');
      setTitle('');
      setSubtitle('');
      setImageFile(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload poster.');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/posters/${id}`);
    toast.info('Poster deleted.');
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-au-navy">
        Brand Ambassador & Sports Fest Posters
      </h2>

      <form onSubmit={handleSubmit} className="au-card grid gap-4 p-6 sm:grid-cols-2">
        <div>
          <label className="au-label">Poster Title</label>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. SPORTS FEST 2026" className="au-input" />
        </div>
        <div>
          <label className="au-label">Brand Ambassador</label>
          <input value={ambassadorName} onChange={(e) => setAmbassadorName(e.target.value)} className="au-input" />
        </div>
        <div>
          <label className="au-label">Subtitle</label>
          <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="au-input" />
        </div>
        <div>
          <label className="au-label">Tagline</label>
          <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="au-input" />
        </div>
        <div>
          <label className="au-label">Theme Variant</label>
          <select value={themeVariant} onChange={(e) => setThemeVariant(e.target.value)} className="au-input">
            <option value="navy-red">Navy & Red</option>
            <option value="crimson-navy">Crimson & Navy</option>
          </select>
        </div>
        <div>
          <label className="au-label">Upload Approved Ambassador Photo</label>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-3.5 py-2.5 text-xs text-slate-600 hover:bg-au-grey">
            <Upload className="h-4 w-4 text-au-red" />
            <span>{imageFile ? imageFile.name : 'Choose university-approved image...'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          </label>
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className="au-btn-red text-xs">
            <Plus className="h-4 w-4" /> Publish Promotional Poster
          </button>
        </div>
      </form>

      <div className="grid gap-4 md:grid-cols-3">
        {posters.map((p) => (
          <div key={p.id} className="au-card flex flex-col justify-between p-5">
            <div>
              {p.image_url && (
                <img src={p.image_url} alt={p.title} className="mb-3 h-36 w-full rounded-xl object-cover" />
              )}
              <span className="text-[11px] font-bold uppercase text-au-red">{p.ambassador_name}</span>
              <h3 className="mt-1 font-heading text-lg font-bold text-au-navy">{p.title}</h3>
              <p className="mt-1 text-xs text-slate-500">{p.subtitle}</p>
            </div>
            <button onClick={() => handleDelete(p.id)} className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-au-red hover:underline">
              <Trash2 className="h-3.5 w-3.5" /> Remove Poster
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
