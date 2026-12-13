import express from 'express';
import { pool } from '../persistence/database.js';

export const healthRouter = express.Router();

healthRouter.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

healthRouter.get('/health/ready', async (_request, response) => {
  try {
    await pool.query('SELECT 1');
    response.status(200).json({ status: 'ready', database: 'connected' });
  } catch (error) {
    const errorCode =
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      typeof error.code === 'string'
        ? error.code
        : 'UNKNOWN';
    console.error('Database readiness check failed', { errorCode });
    response.status(503).json({
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'The database is not available.',
        details: [],
      },
    });
  }
});
