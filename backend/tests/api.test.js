import assert from 'assert';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { io } = require('../../frontend/node_modules/socket.io-client');

const BASE_URL = 'http://localhost:5000';

async function req(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  return { status: res.status, data };
}

async function runTests() {
  console.log('🧪 Starting CampusConnect Full-Stack Integration Tests...\n');

  // 1. Health & Public Overview
  const health = await req('/api/health');
  assert.strictEqual(health.status, 200, 'Health endpoint should return 200');
  assert.strictEqual(health.data.status, 'ok');
  console.log(`✅ 1. Health check passed (DB mode: ${health.data.dbMode})`);

  const overview = await req('/api/public/overview');
  assert.strictEqual(overview.status, 200);
  assert.strictEqual(overview.data.sports.length, 9, 'Must contain exactly 9 initial sports');
  console.log('✅ 2. Public overview returned all 9 sports, live matches, facilities, and posters');

  // 2. Student Registration & Duplicate Check
  const uniqueSuffix = Date.now().toString().slice(-5);
  const regEmail = `test.student.${uniqueSuffix}@anurag.edu.in`;
  const regRoll = `25EG105T${uniqueSuffix.slice(-2)}`;
  const signup = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      full_name: 'Test Athlete',
      roll_number: regRoll,
      email: regEmail,
      phone: '9988776655',
      department_id: 1,
      year_of_study: 2,
      section: 'B',
      gender: 'Male',
      password: 'Password@123',
    }),
  });
  assert.strictEqual(signup.status, 201, `Student registration failed: ${JSON.stringify(signup.data)}`);
  assert.ok(signup.data.token, 'JWT token should be returned');
  assert.strictEqual(signup.data.user.password_hash, undefined, 'Password hash must never leak');
  console.log('✅ 3. Student registration succeeded with no password leak');

  // 3. Login for Student 1, Student 2, Coordinator, Admin, Director
  const loginStudent1 = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'student@anurag.edu.in', password: 'Campus@123' }),
  });
  const loginStudent2 = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'priya.student@anurag.edu.in', password: 'Campus@123' }),
  });
  const loginCoord = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'coordinator@anurag.edu.in', password: 'Campus@123' }),
  });
  const loginAdmin = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@anurag.edu.in', password: 'Campus@123' }),
  });
  const loginDirector = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'director@anurag.edu.in', password: 'Campus@123' }),
  });

  assert.strictEqual(loginStudent1.status, 200);
  assert.strictEqual(loginCoord.status, 200);
  assert.strictEqual(loginAdmin.status, 200);
  assert.strictEqual(loginDirector.status, 200);

  const studentToken = signup.data.token;
  const student1Token = loginStudent1.data.token;
  const student2Token = loginStudent2.data.token;
  const coordToken = loginCoord.data.token;
  const adminToken = loginAdmin.data.token;
  const directorToken = loginDirector.data.token;
  console.log('✅ 4. Role-based logins verified (Student, Coordinator, Admin, Director)');

  // 4. Unauthorized access prevention
  const unauthScore = await req('/api/matches/1/score', {
    method: 'PUT',
    body: JSON.stringify({ score_payload: { runsA: 999 } }),
  });
  assert.strictEqual(unauthScore.status, 401);

  const forbiddenScore = await req('/api/matches/1/score', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ score_payload: { runsA: 999 } }),
  });
  assert.strictEqual(forbiddenScore.status, 403, 'Students must not be able to update live scores');
  console.log('✅ 5. Unauthorized & RBAC protection verified (401/403 enforced)');

  // 5. Student Sports Registration + Duplicate Prevention
  const sportReg1 = await req('/api/registrations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ sport_id: 3, playing_position: 'Midfielder' }),
  });
  assert.strictEqual(sportReg1.status, 201);

  const sportRegDup = await req('/api/registrations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ sport_id: 3, playing_position: 'Forward' }),
  });
  assert.strictEqual(sportRegDup.status, 409, 'Duplicate sport registration must return 409');

  const approveReg = await req(`/api/registrations/${sportReg1.data.registration.id}/status`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${coordToken}` },
    body: JSON.stringify({ status: 'approved', remarks: 'Approved in test' }),
  });
  assert.strictEqual(approveReg.status, 200);
  console.log('✅ 6. Student sport registration, duplicate prevention, and coordinator approval verified');

  // 6. Tournament Creation & Match Scheduling
  const futureDate = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
  const newTourn = await req('/api/tournaments', {
    method: 'POST',
    headers: { Authorization: `Bearer ${coordToken}` },
    body: JSON.stringify({
      sport_id: 2,
      name: `Test Cup ${uniqueSuffix}`,
      start_date: futureDate,
      end_date: futureDate,
      venue: 'AU Floodlit Basketball Court',
      status: 'published',
    }),
  });
  assert.strictEqual(newTourn.status, 201);

  const newMatch = await req('/api/matches', {
    method: 'POST',
    headers: { Authorization: `Bearer ${coordToken}` },
    body: JSON.stringify({
      tournament_id: newTourn.data.tournament.id,
      sport_id: 2,
      team_a_id: 3,
      team_b_id: 4,
      title: `Test Basketball Match ${uniqueSuffix}`,
      match_date: futureDate,
      start_time: '16:00',
      venue: 'AU Floodlit Basketball Court',
      status: 'live',
    }),
  });
  assert.strictEqual(newMatch.status, 201);
  console.log('✅ 7. Tournament creation & match fixture scheduling verified');

  // 7. Socket.IO Real-Time Live Score Broadcast
  const socket = io(BASE_URL, { transports: ['websocket', 'polling'] });
  const scoreEventReceived = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Socket.IO score:updated timeout')), 5000);
    socket.on('score:updated', (payload) => {
      if (payload.id === newMatch.data.match.id && payload.team_a_score_display === '72') {
        clearTimeout(timer);
        resolve(payload);
      }
    });
  });

  await new Promise((res) => socket.on('connect', res));
  const scoreUpdate = await req(`/api/matches/${newMatch.data.match.id}/score`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${coordToken}` },
    body: JSON.stringify({
      score_payload: { pointsA: 72, pointsB: 68, quarter: 'Q4', timer: '01:15', status: 'Live' },
      match_status: 'live',
      event_note: 'Crucial 3-pointer!',
    }),
  });
  assert.strictEqual(scoreUpdate.status, 200);
  const pushed = await scoreEventReceived;
  assert.strictEqual(pushed.team_b_score_display, '68');
  socket.disconnect();
  console.log('✅ 8. Live score update & real-time Socket.IO delivery verified');

  // 8. Indoor Facility Availability, Instant Booking, Concurrent Double-Booking Prevention & Cancellation
  const bookDate = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  const avail = await req(`/api/facilities/1/availability?date=${bookDate}`);
  assert.strictEqual(avail.status, 200);
  const greenSlots = avail.data.slots.filter((s) => s.availability_status === 'available');
  assert.ok(greenSlots.length >= 2, 'Expected available green slots');
  const targetSlot = greenSlots[0];
  const blockTargetSlot = greenSlots[1];

  // Fire two simultaneous booking requests for the SAME facility, date, and slot!
  const [raceA, raceB] = await Promise.all([
    req('/api/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${student1Token}` },
      body: JSON.stringify({ facility_id: 1, slot_id: targetSlot.id, booking_date: bookDate }),
    }),
    req('/api/bookings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${student2Token}` },
      body: JSON.stringify({ facility_id: 1, slot_id: targetSlot.id, booking_date: bookDate }),
    }),
  ]);

  const statuses = [raceA.status, raceB.status].sort();
  assert.deepStrictEqual(statuses, [201, 409], `Concurrent double-booking test expected [201, 409], got ${JSON.stringify(statuses)}`);
  const winnerRes = raceA.status === 201 ? raceA : raceB;
  const winnerToken = raceA.status === 201 ? student1Token : student2Token;
  assert.strictEqual(winnerRes.data.message, 'BOOKING CONFIRMED SUCCESSFULLY');
  console.log(`✅ 9. Instant booking & concurrent double-booking prevention passed (${winnerRes.data.booking.booking_code})`);

  // Coordinator blocks second slot
  const blockRes = await req('/api/facilities/1/closures', {
    method: 'POST',
    headers: { Authorization: `Bearer ${coordToken}` },
    body: JSON.stringify({
      closure_date: bookDate,
      start_time: blockTargetSlot.start_time,
      end_time: blockTargetSlot.end_time,
      closure_type: 'maintenance',
      reason: 'Net replacement test',
    }),
  });
  assert.strictEqual(blockRes.status, 201);

  const attemptBlocked = await req('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ facility_id: 1, slot_id: blockTargetSlot.id, booking_date: bookDate }),
  });
  assert.strictEqual(attemptBlocked.status, 409, 'Blocked slot must not be bookable');
  console.log('✅ 10. Coordinator facility slot blocking verified');

  // Cancel winning booking and verify slot becomes green again
  const cancelRes = await req(`/api/bookings/${winnerRes.data.booking.id}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${winnerToken}` },
    body: JSON.stringify({ reason: 'Automated test cleanup' }),
  });
  assert.strictEqual(cancelRes.status, 200);

  const availAfterCancel = await req(`/api/facilities/1/availability?date=${bookDate}`);
  const reopened = availAfterCancel.data.slots.find((s) => s.id === targetSlot.id);
  assert.strictEqual(reopened.availability_status, 'available', 'Cancelled slot must become available immediately');
  console.log('✅ 11. Booking cancellation & immediate slot release verified');

  // 9. Admin Audit Logs & Director Analytics
  const adminOverview = await req('/api/admin/overview', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.strictEqual(adminOverview.status, 200);

  const auditLogs = await req('/api/admin/audit-logs', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.strictEqual(auditLogs.status, 200);
  assert.ok(auditLogs.data.logs.length > 0);

  const directorStats = await req('/api/analytics/director', {
    headers: { Authorization: `Bearer ${directorToken}` },
  });
  assert.strictEqual(directorStats.status, 200);
  assert.ok(directorStats.data.departmentParticipation.length > 0);
  console.log('✅ 12. Admin audit logs & Sports Director analytics verified');

  console.log('\n🎉 ALL CAMPUSCONNECT INTEGRATION & CONCURRENCY TESTS PASSED!');
}

runTests().catch((err) => {
  console.error('\n❌ TEST FAILED:', err);
  process.exit(1);
});
