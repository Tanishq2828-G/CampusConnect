import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const load = async () => {
    try {
      const { data } = await api.get('/admin/settings');
      setSettings(data.settings || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveSetting = async (item) => {
    try {
      await api.put('/admin/settings', {
        setting_key: item.setting_key,
        setting_value: item.setting_value,
      });
      toast.success(`Updated "${item.setting_key}".`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save setting.');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-au-navy">System Configuration</h2>
      <div className="space-y-4">
        {settings.map((s) => (
          <div key={s.id} className="au-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="max-w-xl">
              <p className="font-mono text-xs font-bold text-au-red">{s.setting_key}</p>
              <p className="mt-1 text-sm text-slate-600">{s.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                value={s.setting_value}
                onChange={(e) =>
                  setSettings((prev) =>
                    prev.map((row) => (row.id === s.id ? { ...row, setting_value: e.target.value } : row))
                  )
                }
                className="au-input w-48"
              />
              <button onClick={() => saveSetting(s)} className="au-btn-navy text-xs">
                <Save className="h-3.5 w-3.5" /> Save
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
