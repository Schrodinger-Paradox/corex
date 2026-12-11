import { Router } from 'express';
import mongoose from 'mongoose';
import { ok } from '../../utils/apiResponse.js';

const router = Router();

router.get('/', (_req, res) => {
  const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return ok(res, {
    status:   'ok',
    app:      'COREX',
    version:  '1.0.0',
    db:       dbState[mongoose.connection.readyState] ?? 'unknown',
    time:     new Date().toISOString(),
  });
});

export default router;
