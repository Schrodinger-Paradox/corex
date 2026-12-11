// Load env first — will exit if required vars are missing
import './config/env.js';
import { env } from './config/env.js';

import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { connectDatabase, disconnectDatabase } from './config/database.js';
import { logger } from './utils/logger.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes   from './modules/auth/auth.routes.js';
import healthRoutes from './modules/health/health.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app       = express();
const httpServer = createServer(app);

// ── Trust proxy (Render sits behind a load balancer) ───────────────────────
app.set('trust proxy', 1);

// ── Security headers ───────────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc:  ["'self'"],
      scriptSrc:   ["'self'"],
      styleSrc:    ["'self'", "'unsafe-inline'"],  // Tailwind inline styles
      imgSrc:      ["'self'", 'data:', 'https://res.cloudinary.com', 'https://*.tile.openstreetmap.org'],
      connectSrc:  ["'self'", 'https://api.cloudinary.com', 'wss:'],
      frameSrc:    ["'none'"],
      objectSrc:   ["'none'"],
    },
  },
  // permissionsPolicy is not in Helmet's types but is passed through as a header
}));

// ── Logging ────────────────────────────────────────────────────────────────
app.use(pinoHttp({ logger }));

// ── Body parsing ───────────────────────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// ── Global rate limit ──────────────────────────────────────────────────────
app.use(rateLimit({
  windowMs:  15 * 60 * 1000,
  max:        200,
  standardHeaders: true,
  legacyHeaders:   false,
}));

// Auth-specific rate limit (tighter)
const authLimiter = rateLimit({
  windowMs:  15 * 60 * 1000,
  max:        20,
  standardHeaders: true,
  legacyHeaders:   false,
});

// ── API routes ─────────────────────────────────────────────────────────────
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth',   authLimiter, authRoutes);

// ── Serve React build (production) ────────────────────────────────────────
const webDist = path.resolve(__dirname, '../../web/dist');
app.use(express.static(webDist));

// Express 5 catch-all for SPA deep links
app.use('/{*splat}', (_req, res) => {
  res.sendFile(path.join(webDist, 'index.html'));
});

// ── Error handler (must be last) ──────────────────────────────────────────
app.use(errorHandler);

// ── Start ──────────────────────────────────────────────────────────────────
async function start() {
  await connectDatabase();

  httpServer.listen(env.PORT, '0.0.0.0', () => {
    logger.info(`COREX API running on port ${env.PORT} [${env.NODE_ENV}]`);
  });
}

start().catch(err => {
  logger.error({ err }, 'Fatal startup error');
  process.exit(1);
});

// ── Graceful shutdown ─────────────────────────────────────────────────────
async function shutdown(signal: string) {
  logger.info(`${signal} received — shutting down`);
  httpServer.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));
