import React, { useEffect, useState } from 'react';
import { Plus, Lock, Trash2, Wrench, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageFacilitiesPage() {
  const [facilities, setFacilities] = useState([]);
  const [indoorSports, setIndoorSports] = useState([]);
  const [selectedFacId, setSelectedFacId] = useState('');
  const [closures, setClosures] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const [facForm, setFacForm] = useState({
    sport_id: '',
    name: '',
    facility_code: '',
    location: '',
    opening_time: '06:00',
    closing_time: '20:00',
    slot_duration_minutes: 60,
    max_bookings_per_student_per_day: 2,
    cancellation_cutoff_minutes: 30,
  });

  const [blockForm, setBlockForm] = useState({
    closure_date: new Date().toISOString().slice(0, 10),
    start_time: '',
    end_time: '',
    closure_type: 'blocked',
    reason: '',
  });

  const loadFacilities = async () => {
    try {
      const [facRes, spRes] = await Promise.all([api.get('/facilities'), api.get('/sports?category=indoor')]);
      const list = facRes.data.facilities || [];
      const spList = spRes.data.sports || [];
      setFacilities(list);
      setIndoorSports(spList);
      if (!facForm.sport_id && spList[0]) {
        setFacForm((p) => ({ ...p, sport_id: String(spList[0].id) }));
      }
      if (!selectedFacId && list[0]) {
        setSelectedFacId(String(list[0].id));
      }
    } finally {
      setLoading(false);
    }
  };

  const loadClosures = async (facId) => {
    if (!facId) return;
    const { data } = await api.get(`/facilities/${facId}/closures`);
    setClosures(data.closures || []);
  };

  useEffect(() => {
    loadFacilities();
  }, []);

  useEffect(() => {
    loadClosures(selectedFacId);
  }, [selectedFacId]);

  const handleCreateFacility = async (e) => {
    e.preventDefault();
    try {
      await api.post('/facilities', facForm);
      toast.success('Facility created & time slots generated automatically.');
      setFacForm((p) => ({ ...p, name: '', facility_code: '', location: '' }));
      loadFacilities();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create facility.');
    }
  };

  const handleUpdateHoursOrStatus = async (fac, patch) => {
    try {
      await api.put(`/facilities/${fac.id}`, { ...patch, regenerate_slots: true });
      toast.success(`${fac.name} updated.`);
      loadFacilities();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    }
  };

  const handleCreateClosure = async (e) => {
    e.preventDefault();
    if (!selectedFacId) return;
    try {
      await api.post(`/facilities/${selectedFacId}/closures`, blockForm);
      toast.success('Facility closure / slot block applied.');
      setBlockForm((p) => ({ ...p, reason: '', start_time: '', end_time: '' }));
      loadClosures(selectedFacId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to block slot.');
    }
  };

  const handleDeleteClosure = async (closureId) => {
    await api.delete(`/facilities/closures/${closureId}`);
    toast.info('Block removed.');
    loadClosures(selectedFacId);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-au-navy">Indoor Facility Management & Operating Hours</h2>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Create Facility */}
        <form onSubmit={handleCreateFacility} className="au-card grid gap-3 p-6 sm:grid-cols-2">
          <h3 className="sm:col-span-2 font-heading text-lg font-bold text-au-navy">Add New Indoor Facility</h3>
          <div>
            <label className="au-label">Indoor Sport</label>
            <select value={facForm.sport_id} onChange={(e) => setFacForm({ ...facForm, sport_id: e.target.value })} className="au-input">
              {indoorSports.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="au-label">Facility Code</label>
            <input required value={facForm.facility_code} onChange={(e) => setFacForm({ ...facForm, facility_code: e.target.value.toUpperCase() })} placeholder="e.g. BAD-C3" className="au-input uppercase" />
          </div>
          <div className="sm:col-span-2">
            <label className="au-label">Facility Name</label>
            <input required value={facForm.name} onChange={(e) => setFacForm({ ...facForm, name: e.target.value })} placeholder="e.g. Badminton Court 3" className="au-input" />
          </div>
          <div className="sm:col-span-2">
            <label className="au-label">Location</label>
            <input required value={facForm.location} onChange={(e) => setFacForm({ ...facForm, location: e.target.value })} placeholder="Indoor Sports Complex" className="au-input" />
          </div>
          <div>
            <label className="au-label">Opening Hour</label>
            <input type="time" value={facForm.opening_time} onChange={(e) => setFacForm({ ...facForm, opening_time: e.target.value })} className="au-input" />
          </div>
          <div>
            <label className="au-label">Closing Hour</label>
            <input type="time" value={facForm.closing_time} onChange={(e) => setFacForm({ ...facForm, closing_time: e.target.value })} className="au-input" />
          </div>
          <div>
            <label className="au-label">Slot Duration (mins)</label>
            <select value={facForm.slot_duration_minutes} onChange={(e) => setFacForm({ ...facForm, slot_duration_minutes: Number(e.target.value) })} className="au-input">
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
              <option value={90}>90 minutes</option>
            </select>
          </div>
          <div>
            <label className="au-label">Max Bookings / Student / Day</label>
            <input type="number" min={1} max={5} value={facForm.max_bookings_per_student_per_day} onChange={(e) => setFacForm({ ...facForm, max_bookings_per_student_per_day: Number(e.target.value) })} className="au-input" />
          </div>
          <div className="sm:col-span-2 pt-1">
            <button type="submit" className="au-btn-red text-xs">
              <Plus className="h-4 w-4" /> Create Facility & Generate Slots
            </button>
          </div>
        </form>

        {/* Block Specific Dates / Slots */}
        <form onSubmit={handleCreateClosure} className="au-card space-y-3 p-6">
          <h3 className="font-heading text-lg font-bold text-au-navy">Block Specific Date or Time Slots</h3>
          <div>
            <label className="au-label">Select Facility</label>
            <select value={selectedFacId} onChange={(e) => setSelectedFacId(e.target.value)} className="au-input">
              {facilities.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.facility_code})</option>)}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="au-label">Date</label>
              <input type="date" required value={blockForm.closure_date} onChange={(e) => setBlockForm({ ...blockForm, closure_date: e.target.value })} className="au-input" />
            </div>
            <div>
              <label className="au-label">Block Type</label>
              <select value={blockForm.closure_type} onChange={(e) => setBlockForm({ ...blockForm, closure_type: e.target.value })} className="au-input">
                <option value="blocked">Blocked (Event/Practice)</option>
                <option value="maintenance">Maintenance</option>
                <option value="holiday">University Holiday</option>
              </select>
            </div>
            <div>
              <label className="au-label">Start Time (Blank = Full Day)</label>
              <input type="time" value={blockForm.start_time} onChange={(e) => setBlockForm({ ...blockForm, start_time: e.target.value })} className="au-input" />
            </div>
            <div>
              <label className="au-label">End Time (Blank = Full Day)</label>
              <input type="time" value={blockForm.end_time} onChange={(e) => setBlockForm({ ...blockForm, end_time: e.target.value })} className="au-input" />
            </div>
          </div>
          <div>
            <label className="au-label">Reason</label>
            <input required value={blockForm.reason} onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })} placeholder="e.g. Varsity team coaching or court maintenance" className="au-input" />
          </div>
          <button type="submit" className="au-btn-navy text-xs">
            <Lock className="h-4 w-4" /> Apply Block / Closure
          </button>

          {closures.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <p className="text-xs font-bold uppercase text-slate-500">Active Closures for Selected Facility</p>
              <div className="mt-2 space-y-2">
                {closures.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-xl bg-au-grey px-3 py-2 text-xs">
                    <div>
                      <strong>{c.closure_date}</strong> ({c.start_time ? `${c.start_time}-${c.end_time}` : 'Full Day'}) • {c.reason}
                    </div>
                    <button type="button" onClick={() => handleDeleteClosure(c.id)} className="text-slate-400 hover:text-au-red">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Existing Facilities List with Inline Hours & Status Controls */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {facilities.map((f) => (
          <div key={f.id} className="au-card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-au-navy px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                {f.sport_name} • {f.facility_code}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  f.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {f.status}
              </span>
            </div>
            <h3 className="font-heading text-lg font-bold text-au-navy">{f.name}</h3>
            <p className="text-xs text-slate-500">{f.location}</p>
            <div className="rounded-xl bg-au-grey p-3 text-xs space-y-1">
              <p>Hours: <strong>{f.opening_time} – {f.closing_time}</strong> ({f.slot_duration_minutes} min slots)</p>
              <p>Daily Limit: <strong>{f.max_bookings_per_student_per_day}/day</strong> • Cutoff: <strong>{f.cancellation_cutoff_minutes}m</strong></p>
            </div>
            <div className="flex flex-wrap gap-2">
              {f.status === 'active' ? (
                <button
                  onClick={() => handleUpdateHoursOrStatus(f, { status: 'maintenance' })}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-200"
                >
                  <Wrench className="h-3.5 w-3.5" /> Mark Maintenance
                </button>
              ) : (
                <button
                  onClick={() => handleUpdateHoursOrStatus(f, { status: 'active' })}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Set Active
                </button>
              )}
              <button
                onClick={() => handleUpdateHoursOrStatus(f, { closing_time: f.closing_time === '20:00' ? '21:00' : '20:00' })}
                className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-au-navy hover:bg-au-grey"
              >
                Toggle Close 20:00/21:00
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
