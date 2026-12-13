import express from 'express';
import { pool } from './persistence/database.js';
import { healthRouter } from './routes/health.js';

export const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use('/api/v1', healthRouter);

app.use((_request, response) => {
  response.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found.',
      details: [],
    },
  });
});

/** @type {import('express').ErrorRequestHandler} */
export const handleApiError = (error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const isMalformedJson =
    error instanceof SyntaxError &&
    'type' in error &&
    error.type === 'entity.parse.failed';

  if (isMalformedJson) {
    response.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'The request body must contain valid JSON.',
        details: [],
      },
    });
    return;
  }

  const errorCode =
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
      ? error.code
      : 'UNKNOWN';
  console.error('Unhandled API error', { errorCode });
  response.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected server error occurred.',
      details: [],
    },
  });
};

app.use(handleApiError);

export { pool };
