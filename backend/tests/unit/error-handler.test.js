import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import { test } from 'node:test';
import { handleApiError } from '../../src/app.js';

test('internal API errors return a safe JSON response', async () => {
  const app = express();
  app.get('/failure', (_request, _response, next) => {
    next(new Error('sensitive internal detail'));
  });
  app.use(handleApiError);

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');

  try {
    const address = server.address();
    assert.ok(address && typeof address !== 'string');

    const response = await fetch(`http://127.0.0.1:${address.port}/failure`);
    const body = await response.text();

    assert.equal(response.status, 500);
    assert.deepEqual(JSON.parse(body), {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected server error occurred.',
        details: [],
      },
    });
    assert.doesNotMatch(body, /sensitive internal detail|stack/i);
  } finally {
    const closed = once(server, 'close');
    server.close();
    await closed;
  }
});
