import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, MapPin, Plus, XCircle } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('upcoming'); // upcoming, completed, cancelled
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const toast = useToast();

  const loadBookings = async () => {
    try {
      const { data } = await api.get('/bookings/mine');
      setBookings(data.bookings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);

  const filtered = bookings.filter((b) => {
    if (tab === 'upcoming') return b.status === 'confirmed' && b.booking_date >= todayStr;
    if (tab === 'completed') return b.status === 'completed' || (b.status === 'confirmed' && b.booking_date < todayStr);
    if (tab === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await api.patch(`/bookings/${cancelTarget.id}/cancel`, {
        reason: 'Cancelled by student via My Bookings',
      });
      toast.success(data.message);
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel booking.');
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-au-navy">My Indoor Facility Bookings</h2>
          <p className="text-sm text-slate-500">
            View Booking IDs, facility schedules, and manage cancellations according to university cutoff policy.
          </p>
        </div>
        <Link to="/student/book-facility" className="au-btn-red text-xs">
          <Plus className="h-4 w-4" /> Book New Slot
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: 'upcoming', label: 'Upcoming Bookings' },
          { key: 'completed', label: 'Completed Bookings' },
          { key: 'cancelled', label: 'Cancelled Bookings' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === t.key ? 'bg-au-navy text-white' : 'bg-white text-au-navy hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={`No ${tab} bookings`}
          description="Reserve Badminton, Table Tennis, Chess, or Carroms slots anytime with instant confirmation."
          action={<Link to="/student/book-facility" className="au-btn-red text-xs">Book Indoor Facility</Link>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((b) => (
            <div key={b.id} className="au-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-au-navy px-3 py-1 text-[11px] font-bold text-white">
                    {b.sport_name}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                      b.status === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : b.status === 'cancelled'
                        ? 'bg-red-100 text-au-red'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>

                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-au-red">
                  Booking ID: {b.booking_code}
                </p>
                <h3 className="mt-1 font-heading text-lg font-bold text-au-navy">{b.facility_name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-au-red" />
                  {b.location}
                </p>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-au-grey px-3.5 py-2.5 text-xs">
                  <span>
                    Date: <strong>{b.booking_date}</strong>
                  </span>
                  <span>
                    Slot: <strong>{b.start_time} – {b.end_time}</strong>
                  </span>
                </div>

                {b.cancellation_reason && (
                  <p className="mt-2 text-xs text-red-700">Reason: {b.cancellation_reason}</p>
                )}
              </div>

              {tab === 'upcoming' && b.status === 'confirmed' && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] text-slate-400">
                    Cutoff: {b.cancellation_cutoff_minutes} min before start
                  </span>
                  <button
                    onClick={() => setCancelTarget(b)}
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-au-red hover:bg-red-100"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Cancel Booking
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        danger
        title="Cancel Facility Booking?"
        message={
          cancelTarget
            ? `Cancel booking ${cancelTarget.booking_code} for ${cancelTarget.facility_name} on ${cancelTarget.booking_date} (${cancelTarget.start_time})? The slot will immediately become available to other students.`
            : ''
        }
        confirmText="Yes, Cancel Booking"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
