import React, { useEffect, useState } from 'react';
import { Megaphone } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function FacultyAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/announcements?audience=faculty')
      .then((res) => setAnnouncements(res.data.announcements || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-5">
      <h2 className="font-heading text-2xl font-bold text-au-navy">Faculty & University Announcements</h2>
      <div className="space-y-4">
        {announcements.map((a) => (
          <div key={a.id} className="au-card p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 font-bold text-au-red">
                <Megaphone className="h-3 w-3" /> {a.category}
              </span>
              <span>{new Date(a.published_at).toLocaleString()}</span>
            </div>
            <h3 className="mt-2 font-heading text-lg font-bold text-au-navy">{a.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{a.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
