import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, getBackendHealth, requestJson } from './backend-api.js';

async function withFetch(mockFetch, run) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mockFetch;
  try {
    await run();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test('health client decodes a JSON API response', async () => {
  await withFetch(
    async (url, options) => {
      assert.equal(url, '/api/v1/health');
      assert.equal(options.headers.get('Accept'), 'application/json');
      return new Response(JSON.stringify({ status: 'ok' }), {
        headers: { 'Content-Type': 'application/json' },
      });
    },
    async () => {
      assert.deepEqual(await getBackendHealth(), { status: 'ok' });
    },
  );
});

test('network failures produce a recoverable API error', async () => {
  await withFetch(
    async () => {
      throw new TypeError('network details should not be exposed');
    },
    async () => {
      await assert.rejects(getBackendHealth(), (error) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.code, 'NETWORK_ERROR');
        assert.match(error.message, /Start it, then retry/);
        assert.doesNotMatch(error.message, /network details/);
        return true;
      });
    },
  );
});

test('non-JSON responses are rejected instead of treated as success', async () => {
  await withFetch(
    async () =>
      new Response('<html>proxy error</html>', {
        headers: { 'Content-Type': 'text/html' },
      }),
    async () => {
      await assert.rejects(getBackendHealth(), (error) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.code, 'INVALID_RESPONSE');
        assert.match(error.message, /non-JSON/);
        return true;
      });
    },
  );
});

test('unexpected health payloads are not treated as healthy', async () => {
  await withFetch(
    async () =>
      new Response(JSON.stringify({ result: 'unknown' }), {
        headers: { 'Content-Type': 'application/json' },
      }),
    async () => {
      await assert.rejects(getBackendHealth(), (error) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.code, 'INVALID_RESPONSE');
        return true;
      });
    },
  );
});

test('API error responses retain safe code, message, and details', async () => {
  await withFetch(
    async () =>
      new Response(
        JSON.stringify({
          error: {
            code: 'DATABASE_UNAVAILABLE',
            message: 'The database is not available.',
            details: [],
          },
        }),
        {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    async () => {
      await assert.rejects(
        requestJson('/api/v1/health/ready'),
        (error) => {
          assert.ok(error instanceof ApiError);
          assert.equal(error.status, 503);
          assert.equal(error.code, 'DATABASE_UNAVAILABLE');
          assert.equal(error.message, 'The database is not available.');
          assert.deepEqual(error.details, []);
          return true;
        },
      );
    },
  );
});
