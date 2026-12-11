import crypto from 'crypto';
import { query, withTransaction } from '../config/db.js';
import { createNotification } from '../utils/notify.js';
import { logAudit } from '../utils/audit.js';

function generateBookingCode() {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CC-BK-${num}-${rand}`;
}

export async function createBooking(req, res) {
  try {
    const { facility_id, slot_id, booking_date } = req.body;
    if (!facility_id || !slot_id || !booking_date) {
      return res.status(400).json({ message: 'Facility, time slot, and booking date are required.' });
    }

    const [studentRows] = await query('SELECT * FROM students WHERE user_id = ?', [req.user.id]);
    const student = studentRows[0];
    if (!student) {
      return res.status(403).json({ message: 'Only student accounts can create indoor facility bookings.' });
    }

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const result = await withTransaction(async (tx) => {
      // Lock facility and slot rows
      const [facRows] = await tx.query(
        `SELECT f.*, s.name AS sport_name
         FROM sports_facilities f
         JOIN sports s ON f.sport_id = s.id
         WHERE f.id = ? FOR UPDATE`,
        [Number(facility_id)]
      );
      const facility = facRows[0];
      if (!facility) {
        const err = new Error('Selected facility does not exist.');
        err.status = 404;
        throw err;
      }
      if (facility.status !== 'active') {
        const err = new Error(`Facility is currently unavailable (${facility.status}).`);
        err.status = 409;
        throw err;
      }

      const [slotRows] = await tx.query(
        'SELECT * FROM facility_slots WHERE id = ? AND facility_id = ? AND is_active = 1',
        [Number(slot_id), facility.id]
      );
      const slot = slotRows[0];
      if (!slot) {
        const err = new Error('Selected time slot is no longer active for this facility.');
        err.status = 404;
        throw err;
      }

      if (booking_date < todayStr || (booking_date === todayStr && slot.start_time <= currentHHMM)) {
        const err = new Error('Cannot book a time slot in the past.');
        err.status = 400;
        throw err;
      }

      // Check closures / maintenance blocks
      const [closures] = await tx.query(
        'SELECT * FROM facility_closures WHERE facility_id = ? AND closure_date = ?',
        [facility.id, booking_date]
      );
      const blocked = closures.find((c) => {
        if (!c.start_time || !c.end_time) return true;
        return slot.start_time < c.end_time && slot.end_time > c.start_time;
      });
      if (blocked) {
        const err = new Error(`Slot is blocked (${blocked.closure_type}): ${blocked.reason}`);
        err.status = 409;
        throw err;
      }

      // Check student daily limit
      const [dailyRows] = await tx.query(
        "SELECT COUNT(*) AS cnt FROM facility_bookings WHERE student_id = ? AND booking_date = ? AND status = 'confirmed'",
        [student.id, booking_date]
      );
      if (Number(dailyRows[0]?.cnt || 0) >= Number(facility.max_bookings_per_student_per_day)) {
        const err = new Error(
          `Daily booking limit reached (${facility.max_bookings_per_student_per_day} bookings/day allowed).`
        );
        err.status = 409;
        throw err;
      }

      // Check existing confirmed/blocked booking with row lock
      const lockKey = `${facility.id}:${booking_date}:${slot.start_time}`;
      const [existing] = await tx.query(
        "SELECT id FROM facility_bookings WHERE active_lock_key = ? OR (facility_id = ? AND booking_date = ? AND start_time = ? AND status IN ('confirmed', 'blocked')) FOR UPDATE",
        [lockKey, facility.id, booking_date, slot.start_time]
      );
      if (existing.length > 0) {
        const err = new Error('This time slot has just been booked by another student. Please pick a green slot.');
        err.status = 409;
        throw err;
      }

      const bookingCode = generateBookingCode();
      const [insRes] = await tx.query(
        `INSERT INTO facility_bookings
         (booking_code, facility_id, slot_id, student_id, booking_date, start_time, end_time, status, active_lock_key)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)`,
        [bookingCode, facility.id, slot.id, student.id, booking_date, slot.start_time, slot.end_time, lockKey]
      );

      return {
        id: insRes.insertId,
        booking_code: bookingCode,
        student_name: req.user.full_name,
        roll_number: student.roll_number,
        sport_name: facility.sport_name,
        facility_name: facility.name,
        location: facility.location,
        booking_date,
        start_time: slot.start_time,
        end_time: slot.end_time,
        status: 'confirmed',
      };
    });

    await createNotification({
      userId: req.user.id,
      title: `Booking Confirmed: ${result.sport_name}`,
      message: `${result.facility_name} booked for ${result.booking_date} (${result.start_time} - ${result.end_time}). ID: ${result.booking_code}`,
      type: 'booking',
      referenceUrl: '/student/my-bookings',
    });

    await logAudit({
      userId: req.user.id,
      userRole: 'student',
      action: 'FACILITY_BOOKING_CONFIRMED',
      entityType: 'facility_bookings',
      entityId: result.id,
      details: { booking_code: result.booking_code, facility: result.facility_name, booking_date },
      ipAddress: req.ip,
    });

    return res.status(201).json({
      message: 'BOOKING CONFIRMED SUCCESSFULLY',
      booking: result,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY' || String(err.message).includes('UNIQUE')) {
      return res.status(409).json({
        message: 'Double-booking prevented: This slot is already reserved.',
      });
    }
    if (err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error('[Bookings] createBooking error:', err);
    return res.status(500).json({ message: 'Failed to confirm facility booking.' });
  }
}

export async function getMyBookings(req, res) {
  try {
    const [studentRows] = await query('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
    if (!studentRows[0]) return res.json({ bookings: [] });

    const [bookings] = await query(
      `SELECT fb.*, f.name AS facility_name, f.facility_code, f.location, f.cancellation_cutoff_minutes,
              s.name AS sport_name, s.slug AS sport_slug
       FROM facility_bookings fb
       JOIN sports_facilities f ON fb.facility_id = f.id
       JOIN sports s ON f.sport_id = s.id
       WHERE fb.student_id = ?
       ORDER BY fb.booking_date DESC, fb.start_time DESC`,
      [studentRows[0].id]
    );
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch your bookings.' });
  }
}

export async function listAllBookings(req, res) {
  try {
    const { facility_id, booking_date, status } = req.query;
    const conditions = [];
    const params = [];
    if (facility_id) {
      conditions.push('fb.facility_id = ?');
      params.push(Number(facility_id));
    }
    if (booking_date) {
      conditions.push('fb.booking_date = ?');
      params.push(booking_date);
    }
    if (status) {
      conditions.push('fb.status = ?');
      params.push(status);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [bookings] = await query(
      `SELECT fb.*, f.name AS facility_name, f.location, s.name AS sport_name,
              st.roll_number, u.full_name AS student_name, u.email AS student_email, d.code AS department_code
       FROM facility_bookings fb
       JOIN sports_facilities f ON fb.facility_id = f.id
       JOIN sports s ON f.sport_id = s.id
       JOIN students st ON fb.student_id = st.id
       JOIN users u ON st.user_id = u.id
       LEFT JOIN departments d ON st.department_id = d.id
       ${where}
       ORDER BY fb.booking_date DESC, fb.start_time DESC`,
      params
    );
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list facility bookings.' });
  }
}

export async function cancelBooking(req, res) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const [rows] = await query(
      `SELECT fb.*, f.name AS facility_name, f.cancellation_cutoff_minutes, st.user_id
       FROM facility_bookings fb
       JOIN sports_facilities f ON fb.facility_id = f.id
       JOIN students st ON fb.student_id = st.id
       WHERE fb.id = ?`,
      [id]
    );
    const booking = rows[0];
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: `Cannot cancel booking with status "${booking.status}".` });
    }

    const isPrivileged = ['coordinator', 'admin'].includes(req.user.role);
    if (!isPrivileged && booking.user_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only cancel your own bookings.' });
    }

    // Enforce cancellation cutoff policy for students
    if (!isPrivileged) {
      const slotDateTime = new Date(`${booking.booking_date}T${booking.start_time}:00`);
      const diffMinutes = (slotDateTime.getTime() - Date.now()) / 60000;
      if (diffMinutes < Number(booking.cancellation_cutoff_minutes || 30)) {
        return res.status(400).json({
          message: `University policy requires cancelling at least ${booking.cancellation_cutoff_minutes} minutes before the slot starts.`,
        });
      }
    }

    await query(
      `UPDATE facility_bookings
       SET status = 'cancelled',
           active_lock_key = NULL,
           cancellation_reason = ?,
           cancelled_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [reason || (isPrivileged ? 'Cancelled by Sports Coordinator' : 'Cancelled by Student'), id]
    );

    await createNotification({
      userId: booking.user_id,
      title: 'Facility Booking Cancelled',
      message: `Booking ${booking.booking_code} for ${booking.facility_name} on ${booking.booking_date} (${booking.start_time}) has been cancelled.`,
      type: 'info',
      referenceUrl: '/student/my-bookings',
    });

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'FACILITY_BOOKING_CANCELLED',
      entityType: 'facility_bookings',
      entityId: id,
      details: { booking_code: booking.booking_code, reason },
      ipAddress: req.ip,
    });

    return res.json({ message: 'Booking cancelled and time slot released.' });
  } catch (err) {
    console.error('[Bookings] cancelBooking error:', err);
    return res.status(500).json({ message: 'Failed to cancel booking.' });
  }
}
