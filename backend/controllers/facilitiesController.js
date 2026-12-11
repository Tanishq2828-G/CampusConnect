import { query, withTransaction } from '../config/db.js';
import { logAudit } from '../utils/audit.js';

export function buildSlotsFromHours(openingTime, closingTime, durationMinutes) {
  const [openH, openM] = openingTime.split(':').map(Number);
  const [closeH, closeM] = closingTime.split(':').map(Number);
  let cursor = openH * 60 + openM;
  const endLimit = closeH * 60 + closeM;
  const slots = [];

  while (cursor + Number(durationMinutes) <= endLimit) {
    const startH = String(Math.floor(cursor / 60)).padStart(2, '0');
    const startM = String(cursor % 60).padStart(2, '0');
    const next = cursor + Number(durationMinutes);
    const endH = String(Math.floor(next / 60)).padStart(2, '0');
    const endM = String(next % 60).padStart(2, '0');
    const start_time = `${startH}:${startM}`;
    const end_time = `${endH}:${endM}`;
    slots.push({ start_time, end_time, label: `${start_time} - ${end_time}` });
    cursor = next;
  }
  return slots;
}

function overlapsRange(slotStart, slotEnd, blockStart, blockEnd) {
  if (!blockStart || !blockEnd) return true; // full day closure
  return slotStart < blockEnd && slotEnd > blockStart;
}

export async function listFacilities(req, res) {
  try {
    const { sport_slug } = req.query;
    const where = sport_slug ? 'WHERE s.slug = ?' : '';
    const params = sport_slug ? [sport_slug] : [];

    const [facilities] = await query(
      `SELECT f.*, s.name AS sport_name, s.slug AS sport_slug
       FROM sports_facilities f
       JOIN sports s ON f.sport_id = s.id
       ${where}
       ORDER BY s.name ASC, f.name ASC`,
      params
    );
    return res.json({ facilities });
  } catch (err) {
    console.error('[Facilities] listFacilities error:', err);
    return res.status(500).json({ message: 'Failed to list indoor facilities.' });
  }
}

export async function getFacilityAvailability(req, res) {
  try {
    const { id } = req.params;
    const date = req.query.date || new Date().toISOString().slice(0, 10);

    const [facRows] = await query(
      `SELECT f.*, s.name AS sport_name, s.slug AS sport_slug
       FROM sports_facilities f
       JOIN sports s ON f.sport_id = s.id
       WHERE f.id = ?`,
      [id]
    );
    const facility = facRows[0];
    if (!facility) {
      return res.status(404).json({ message: 'Facility not found.' });
    }

    const [slots] = await query(
      'SELECT * FROM facility_slots WHERE facility_id = ? AND is_active = 1 ORDER BY start_time ASC',
      [id]
    );

    const [bookings] = await query(
      `SELECT fb.id, fb.slot_id, fb.start_time, fb.end_time, fb.booking_code, fb.status, fb.student_id
       FROM facility_bookings fb
       WHERE fb.facility_id = ? AND fb.booking_date = ? AND fb.status IN ('confirmed', 'blocked')`,
      [id, date]
    );

    const [closures] = await query(
      'SELECT * FROM facility_closures WHERE facility_id = ? AND closure_date = ?',
      [id, date]
    );

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const slotStates = slots.map((slot) => {
      // 1. Check facility global maintenance / closed status
      if (facility.status !== 'active') {
        return {
          ...slot,
          availability_status: facility.status === 'maintenance' ? 'maintenance' : 'blocked',
          reason: `Facility is currently ${facility.status}`,
          indicator: 'grey',
        };
      }

      // 2. Check closures for that date
      const matchingClosure = closures.find((c) =>
        overlapsRange(slot.start_time, slot.end_time, c.start_time, c.end_time)
      );
      if (matchingClosure) {
        return {
          ...slot,
          availability_status: matchingClosure.closure_type === 'maintenance' ? 'maintenance' : 'blocked',
          reason: matchingClosure.reason,
          indicator: 'grey',
        };
      }

      // 3. Check existing confirmed/blocked booking
      const existingBooking = bookings.find((b) => b.start_time === slot.start_time);
      if (existingBooking) {
        return {
          ...slot,
          availability_status: existingBooking.status === 'blocked' ? 'blocked' : 'booked',
          booking_code: existingBooking.booking_code,
          reason: existingBooking.status === 'blocked' ? 'Blocked by Coordinator' : 'Already Booked',
          indicator: existingBooking.status === 'blocked' ? 'grey' : 'red',
        };
      }

      // 4. Check past date/time
      if (date < todayStr || (date === todayStr && slot.start_time <= currentHHMM)) {
        return {
          ...slot,
          availability_status: 'blocked',
          reason: 'Time slot has passed',
          indicator: 'grey',
        };
      }

      return {
        ...slot,
        availability_status: 'available',
        reason: 'Available for instant booking',
        indicator: 'green',
      };
    });

    return res.json({ facility, date, slots: slotStates, closures });
  } catch (err) {
    console.error('[Facilities] getFacilityAvailability error:', err);
    return res.status(500).json({ message: 'Failed to load facility availability.' });
  }
}

export async function createFacility(req, res) {
  try {
    const {
      sport_id,
      name,
      facility_code,
      location,
      description,
      opening_time = '06:00',
      closing_time = '20:00',
      slot_duration_minutes = 60,
      max_bookings_per_student_per_day = 2,
      cancellation_cutoff_minutes = 30,
      status = 'active',
    } = req.body;

    if (!sport_id || !name || !facility_code || !location) {
      return res.status(400).json({ message: 'Sport, name, facility code, and location are required.' });
    }

    const generatedSlots = buildSlotsFromHours(opening_time, closing_time, Number(slot_duration_minutes));
    if (generatedSlots.length === 0) {
      return res.status(400).json({ message: 'Opening and closing hours must yield at least one time slot.' });
    }

    const facilityId = await withTransaction(async (tx) => {
      const [fRes] = await tx.query(
        `INSERT INTO sports_facilities
         (sport_id, name, facility_code, location, description, opening_time, closing_time, slot_duration_minutes, max_bookings_per_student_per_day, cancellation_cutoff_minutes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          Number(sport_id),
          name.trim(),
          facility_code.trim().toUpperCase(),
          location.trim(),
          description || null,
          opening_time,
          closing_time,
          Number(slot_duration_minutes),
          Number(max_bookings_per_student_per_day),
          Number(cancellation_cutoff_minutes),
          status,
        ]
      );
      const id = fRes.insertId;
      for (const sl of generatedSlots) {
        await tx.query(
          'INSERT INTO facility_slots (facility_id, start_time, end_time, label, is_active) VALUES (?, ?, ?, ?, 1)',
          [id, sl.start_time, sl.end_time, sl.label]
        );
      }
      return id;
    });

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'FACILITY_CREATED',
      entityType: 'sports_facilities',
      entityId: facilityId,
      details: { name, facility_code, opening_time, closing_time },
      ipAddress: req.ip,
    });

    const [rows] = await query('SELECT * FROM sports_facilities WHERE id = ?', [facilityId]);
    return res.status(201).json({ facility: rows[0], slotsGenerated: generatedSlots.length });
  } catch (err) {
    console.error('[Facilities] createFacility error:', err);
    return res.status(500).json({ message: 'Failed to create facility (code may already exist).' });
  }
}

export async function updateFacility(req, res) {
  try {
    const { id } = req.params;
    const {
      name,
      location,
      description,
      opening_time,
      closing_time,
      slot_duration_minutes,
      max_bookings_per_student_per_day,
      cancellation_cutoff_minutes,
      status,
      regenerate_slots,
    } = req.body;

    await withTransaction(async (tx) => {
      await tx.query(
        `UPDATE sports_facilities
         SET name = COALESCE(?, name),
             location = COALESCE(?, location),
             description = COALESCE(?, description),
             opening_time = COALESCE(?, opening_time),
             closing_time = COALESCE(?, closing_time),
             slot_duration_minutes = COALESCE(?, slot_duration_minutes),
             max_bookings_per_student_per_day = COALESCE(?, max_bookings_per_student_per_day),
             cancellation_cutoff_minutes = COALESCE(?, cancellation_cutoff_minutes),
             status = COALESCE(?, status)
         WHERE id = ?`,
        [
          name || null,
          location || null,
          description || null,
          opening_time || null,
          closing_time || null,
          slot_duration_minutes ? Number(slot_duration_minutes) : null,
          max_bookings_per_student_per_day ? Number(max_bookings_per_student_per_day) : null,
          cancellation_cutoff_minutes !== undefined ? Number(cancellation_cutoff_minutes) : null,
          status || null,
          id,
        ]
      );

      if (regenerate_slots || opening_time || closing_time || slot_duration_minutes) {
        const [fRows] = await tx.query('SELECT * FROM sports_facilities WHERE id = ?', [id]);
        const fac = fRows[0];
        if (fac) {
          const newSlots = buildSlotsFromHours(fac.opening_time, fac.closing_time, fac.slot_duration_minutes);
          await tx.query('UPDATE facility_slots SET is_active = 0 WHERE facility_id = ?', [id]);
          for (const sl of newSlots) {
            const [existing] = await tx.query(
              'SELECT id FROM facility_slots WHERE facility_id = ? AND start_time = ? AND end_time = ?',
              [id, sl.start_time, sl.end_time]
            );
            if (existing.length > 0) {
              await tx.query('UPDATE facility_slots SET is_active = 1, label = ? WHERE id = ?', [sl.label, existing[0].id]);
            } else {
              await tx.query(
                'INSERT INTO facility_slots (facility_id, start_time, end_time, label, is_active) VALUES (?, ?, ?, ?, 1)',
                [id, sl.start_time, sl.end_time, sl.label]
              );
            }
          }
        }
      }
    });

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'FACILITY_UPDATED',
      entityType: 'sports_facilities',
      entityId: id,
      details: { status, opening_time, closing_time },
      ipAddress: req.ip,
    });

    const [rows] = await query('SELECT * FROM sports_facilities WHERE id = ?', [id]);
    return res.json({ facility: rows[0] });
  } catch (err) {
    console.error('[Facilities] updateFacility error:', err);
    return res.status(500).json({ message: 'Failed to update facility.' });
  }
}

export async function listClosures(req, res) {
  try {
    const { id } = req.params;
    const [closures] = await query(
      'SELECT * FROM facility_closures WHERE facility_id = ? ORDER BY closure_date DESC, start_time ASC',
      [id]
    );
    return res.json({ closures });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to list closures.' });
  }
}

export async function createClosure(req, res) {
  try {
    const { id } = req.params;
    const { closure_date, start_time, end_time, closure_type = 'blocked', reason } = req.body;
    if (!closure_date || !reason) {
      return res.status(400).json({ message: 'Closure date and reason are required.' });
    }

    const [result] = await query(
      `INSERT INTO facility_closures (facility_id, closure_date, start_time, end_time, closure_type, reason, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, closure_date, start_time || null, end_time || null, closure_type, reason.trim(), req.user.id]
    );

    await logAudit({
      userId: req.user.id,
      userRole: req.user.role,
      action: 'FACILITY_SLOT_BLOCKED',
      entityType: 'facility_closures',
      entityId: result.insertId,
      details: { facility_id: id, closure_date, start_time, end_time, closure_type, reason },
      ipAddress: req.ip,
    });

    const [rows] = await query('SELECT * FROM facility_closures WHERE id = ?', [result.insertId]);
    return res.status(201).json({ closure: rows[0] });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to block facility date/slot.' });
  }
}

export async function deleteClosure(req, res) {
  try {
    await query('DELETE FROM facility_closures WHERE id = ?', [req.params.closureId]);
    return res.json({ message: 'Facility block removed.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to remove facility block.' });
  }
}
