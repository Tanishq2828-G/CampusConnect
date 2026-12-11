import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, Calendar, Clock, MapPin, Building2, ShieldCheck, XCircle } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

export default function IndoorBookingPage() {
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [facilities, setFacilities] = useState([]);
  const [selectedSport, setSelectedSport] = useState(searchParams.get('sport') || 'all');
  const [selectedFacilityId, setSelectedFacilityId] = useState(searchParams.get('facilityId') || '');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [availability, setAvailability] = useState(null);
  const [loadingFacilities, setLoadingFacilities] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [pendingSlot, setPendingSlot] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [confirmedReceipt, setConfirmedReceipt] = useState(null);

  useEffect(() => {
    api
      .get('/facilities')
      .then((res) => {
        const list = res.data.facilities || [];
        setFacilities(list);
        const paramId = searchParams.get('facilityId');
        const paramSport = searchParams.get('sport');
        if (paramId && list.some((f) => String(f.id) === paramId)) {
          setSelectedFacilityId(paramId);
        } else if (paramSport) {
          const match = list.find((f) => f.sport_slug === paramSport);
          if (match) setSelectedFacilityId(String(match.id));
          else if (list[0]) setSelectedFacilityId(String(list[0].id));
        } else if (list[0]) {
          setSelectedFacilityId(String(list[0].id));
        }
      })
      .catch(console.error)
      .finally(() => setLoadingFacilities(false));
  }, []);

  const filteredFacilities =
    selectedSport === 'all' ? facilities : facilities.filter((f) => f.sport_slug === selectedSport);

  useEffect(() => {
    if (filteredFacilities.length > 0 && !filteredFacilities.some((f) => String(f.id) === String(selectedFacilityId))) {
      setSelectedFacilityId(String(filteredFacilities[0].id));
    }
  }, [selectedSport, facilities]);

  const loadAvailability = async () => {
    if (!selectedFacilityId || !selectedDate) return;
    setLoadingSlots(true);
    try {
      const { data } = await api.get(`/facilities/${selectedFacilityId}/availability?date=${selectedDate}`);
      setAvailability(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load slots.');
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    loadAvailability();
  }, [selectedFacilityId, selectedDate]);

  const handleConfirmBooking = async () => {
    if (!pendingSlot) return;
    setBookingLoading(true);
    try {
      const { data } = await api.post('/bookings', {
        facility_id: Number(selectedFacilityId),
        slot_id: pendingSlot.id,
        booking_date: selectedDate,
      });
      setConfirmedReceipt(data.booking);
      setPendingSlot(null);
      toast.success('BOOKING CONFIRMED SUCCESSFULLY');
      await loadAvailability();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not confirm booking.');
      setPendingSlot(null);
      await loadAvailability();
    } finally {
      setBookingLoading(false);
    }
  };

  if (loadingFacilities) return <LoadingSpinner />;

  const indoorSports = [
    { slug: 'all', name: 'All Indoor Sports' },
    { slug: 'badminton', name: 'Badminton' },
    { slug: 'table-tennis', name: 'Table Tennis' },
    { slug: 'chess', name: 'Chess' },
    { slug: 'carroms', name: 'Carroms' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-au-navy p-6 text-white shadow-card">
        <span className="rounded-full bg-au-red px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          Direct Booking • Instant Confirmation
        </span>
        <h2 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
          Indoor Sports Facility Booking
        </h2>
        <p className="mt-1 text-sm text-slate-200">
          Select an indoor sport, court or table, and date. Green slots confirm immediately with database-level double-booking protection.
        </p>
      </div>

      {/* Confirmation Receipt Banner */}
      {confirmedReceipt && (
        <div className="rounded-3xl border-2 border-emerald-500 bg-emerald-50 p-6 shadow-md">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-emerald-600" />
              <div>
                <p className="text-sm font-extrabold uppercase tracking-wider text-emerald-800">
                  BOOKING CONFIRMED SUCCESSFULLY
                </p>
                <p className="mt-1 text-xs text-emerald-700">
                  Your indoor court/table has been reserved immediately. Present your Booking ID at the Indoor Sports Desk.
                </p>
              </div>
            </div>
            <button onClick={() => setConfirmedReceipt(null)} className="text-emerald-700 hover:text-emerald-900">
              <XCircle className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 grid gap-3 rounded-2xl bg-white p-4 text-xs sm:grid-cols-3 lg:grid-cols-6">
            <div>
              <span className="text-slate-500">Booking ID</span>
              <p className="font-extrabold text-au-red">{confirmedReceipt.booking_code}</p>
            </div>
            <div>
              <span className="text-slate-500">Student</span>
              <p className="font-bold text-au-navy">{confirmedReceipt.student_name}</p>
            </div>
            <div>
              <span className="text-slate-500">Sport</span>
              <p className="font-bold text-au-navy">{confirmedReceipt.sport_name}</p>
            </div>
            <div>
              <span className="text-slate-500">Facility</span>
              <p className="font-bold text-au-navy">{confirmedReceipt.facility_name}</p>
            </div>
            <div>
              <span className="text-slate-500">Date & Slot</span>
              <p className="font-bold text-au-navy">
                {confirmedReceipt.booking_date} ({confirmedReceipt.start_time} - {confirmedReceipt.end_time})
              </p>
            </div>
            <div>
              <span className="text-slate-500">Status</span>
              <p className="font-extrabold uppercase text-emerald-700">{confirmedReceipt.status}</p>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <Link to="/student/my-bookings" className="au-btn-navy text-xs">
              View in My Bookings →
            </Link>
          </div>
        </div>
      )}

      {/* Selection Controls */}
      <div className="au-card p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="au-label">1. Select Indoor Sport</label>
            <select
              value={selectedSport}
              onChange={(e) => setSelectedSport(e.target.value)}
              className="au-input"
            >
              {indoorSports.map((sp) => (
                <option key={sp.slug} value={sp.slug}>
                  {sp.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="au-label">2. Select Facility / Court / Table</label>
            <select
              value={selectedFacilityId}
              onChange={(e) => setSelectedFacilityId(e.target.value)}
              className="au-input"
            >
              {filteredFacilities.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.opening_time} - {f.closing_time})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="au-label">3. Select Date</label>
            <input
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="au-input"
            />
          </div>
        </div>

        {/* Visual Legend */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-800">
              <span className="h-3.5 w-3.5 rounded-sm bg-emerald-500" /> Green: Available (Instant Book)
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-red-700">
              <span className="h-3.5 w-3.5 rounded-sm bg-au-red" /> Red: Booked
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-slate-600">
              <span className="h-3.5 w-3.5 rounded-sm bg-slate-400" /> Grey: Blocked / Maintenance / Passed
            </span>
          </div>

          {availability?.facility && (
            <span className="flex items-center gap-1 text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-au-red" />
              {availability.facility.location} • Max {availability.facility.max_bookings_per_student_per_day}/day
            </span>
          )}
        </div>
      </div>

      {/* Time Slot Grid */}
      <div className="au-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-heading text-xl font-bold text-au-navy">
            <Clock className="h-5 w-5 text-au-red" />
            Time Slots for {selectedDate}
          </h3>
          {availability?.facility && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-au-grey px-3 py-1 text-xs font-bold text-au-navy">
              <Building2 className="h-3.5 w-3.5" />
              {availability.facility.name}
            </span>
          )}
        </div>

        {loadingSlots ? (
          <LoadingSpinner label="Checking real-time facility availability..." />
        ) : !availability?.slots?.length ? (
          <p className="py-8 text-center text-sm text-slate-500">No slots configured for this facility.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {availability.slots.map((slot) => {
              const isAvail = slot.availability_status === 'available';
              const isBooked = slot.availability_status === 'booked';

              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={!isAvail}
                  onClick={() => isAvail && setPendingSlot(slot)}
                  className={`flex flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all ${
                    isAvail
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950 hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-100 hover:shadow-md cursor-pointer'
                      : isBooked
                      ? 'border-red-200 bg-red-50 text-red-900 cursor-not-allowed opacity-90'
                      : 'border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-bold text-sm">{slot.label}</span>
                    <span
                      className={`h-3 w-3 rounded-full ${
                        isAvail ? 'bg-emerald-500' : isBooked ? 'bg-au-red' : 'bg-slate-400'
                      }`}
                    />
                  </div>
                  <span className="mt-2 text-[11px] font-bold uppercase tracking-wider">
                    {slot.availability_status}
                  </span>
                  <span className="mt-0.5 text-[11px] opacity-80 line-clamp-1">{slot.reason}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(pendingSlot)}
        title="Confirm Instant Slot Booking"
        message={
          pendingSlot && availability?.facility
            ? `Reserve ${availability.facility.name} on ${selectedDate} for ${pendingSlot.label}? Confirmation is instant and your Booking ID will be generated immediately.`
            : ''
        }
        confirmText="Confirm Booking Now"
        loading={bookingLoading}
        onConfirm={handleConfirmBooking}
        onCancel={() => setPendingSlot(null)}
      />
    </div>
  );
}
