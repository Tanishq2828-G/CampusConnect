import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import { initDatabaseConnection, getDbMode } from './config/db.js';
import { initSocketIO } from './sockets/index.js';

import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import sportsRoutes from './routes/sportsRoutes.js';
import tournamentsRoutes from './routes/tournamentsRoutes.js';
import matchesRoutes from './routes/matchesRoutes.js';
import registrationsRoutes from './routes/registrationsRoutes.js';
import facilitiesRoutes from './routes/facilitiesRoutes.js';
import bookingsRoutes from './routes/bookingsRoutes.js';
import announcementsRoutes from './routes/announcementsRoutes.js';
import notificationsRoutes from './routes/notificationsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const server = http.createServer(app);
const PORT = Number(process.env.PORT || 5000);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: [FRONTEND_URL, 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'CampusConnect Anurag University Sports API',
    dbMode: getDbMode(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/sports', sportsRoutes);
app.use('/api/tournaments', tournamentsRoutes);
app.use('/api/matches', matchesRoutes);
app.use('/api/registrations', registrationsRoutes);
app.use('/api/facilities', facilitiesRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error.',
  });
});

initSocketIO(server, FRONTEND_URL);

initDatabaseConnection()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`🚀 CampusConnect Backend running at http://localhost:${PORT} (DB: ${getDbMode()})`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to initialize database connection:', err);
    process.exit(1);
  });

export { app, server };
