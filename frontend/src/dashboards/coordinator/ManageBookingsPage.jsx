import React, { useEffect, useState } from 'react';
import { XCircle } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const load = async () => {
    try {
      const { data } = await api.get('/bookings');
      setBookings(data.bookings || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancelBooking = async (id) => {
    try {
      await api.patch(`/bookings/${id}/cancel`, { reason: 'Cancelled by Coordinator' });
      toast.success('Booking cancelled & slot reopened.');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel booking.');
    }
  };

  if (loading) return <LoadingSpinner />;

  const filtered = statusFilter === 'all' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-au-navy">Indoor Facility Booking History</h2>
          <p className="text-sm text-slate-500">Monitor all student bookings and manage administrative cancellations.</p>
        </div>
        <div className="flex gap-2">
          {['all', 'confirmed', 'completed', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize ${
                statusFilter === st ? 'bg-au-red text-white' : 'bg-white text-au-navy'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="au-card overflow-x-auto p-5">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-au-grey uppercase text-slate-600">
            <tr>
              <th className="px-3 py-3">Booking ID</th>
              <th className="px-3 py-3">Student</th>
              <th className="px-3 py-3">Facility</th>
              <th className="px-3 py-3">Date & Slot</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((b) => (
              <tr key={b.id}>
                <td className="px-3 py-3 font-extrabold text-au-red">{b.booking_code}</td>
                <td className="px-3 py-3">
                  <p className="font-bold text-au-navy">{b.student_name}</p>
                  <p className="text-slate-400">{b.roll_number} ({b.department_code})</p>
                </td>
                <td className="px-3 py-3">
                  <p className="font-semibold text-au-navy">{b.facility_name}</p>
                  <p className="text-slate-400">{b.sport_name}</p>
                </td>
                <td className="px-3 py-3">
                  {b.booking_date} • <strong>{b.start_time} - {b.end_time}</strong>
                </td>
                <td className="px-3 py-3">
                  <span className="rounded-full bg-au-grey px-2.5 py-0.5 font-bold uppercase text-au-navy">
                    {b.status}
                  </span>
                </td>
                <td className="px-3 py-3">
                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => cancelBooking(b.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 font-bold text-au-red hover:bg-red-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
