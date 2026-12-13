import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { createTestDatabase } from './helpers/database-fixture.js';

const testDatabase = await createTestDatabase();
process.env.DATABASE_URL = testDatabase.connectionString;
const [{ app, pool }, { runMigrations }] = await Promise.all([
  import('../../src/app.js'),
  import('../../src/persistence/migration-runner.js'),
]);

/** @type {import('node:http').Server | undefined} */
let server;
/** @type {string} */
let baseUrl;
/** @type {string[]} */
let appliedMigrations = [];

before(async () => {
  appliedMigrations = await runMigrations(pool);
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('The test server did not bind to a TCP address.');
  }
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  try {
    if (server?.listening) {
      const closed = once(server, 'close');
      server.close();
      await closed;
    }
  } finally {
    try {
      await pool.end();
    } finally {
      await testDatabase.dispose();
    }
  }
});

test('health endpoint reports process readiness', async () => {
  const response = await fetch(`${baseUrl}/api/v1/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('readiness endpoint confirms the isolated database connection', async () => {
  const response = await fetch(`${baseUrl}/api/v1/health/ready`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: 'ready',
    database: 'connected',
  });
});

test('readiness endpoint returns a safe error when the database is unavailable', async () => {
  const originalQuery = pool.query;
  pool.query = async () => {
    throw new Error('sensitive database connection detail');
  };

  try {
    const response = await fetch(`${baseUrl}/api/v1/health/ready`);
    const body = await response.text();

    assert.equal(response.status, 503);
    assert.deepEqual(JSON.parse(body), {
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'The database is not available.',
        details: [],
      },
    });
    assert.doesNotMatch(body, /sensitive database connection detail/);
  } finally {
    pool.query = originalQuery;
  }
});

test('unknown routes use the common JSON error shape', async () => {
  const response = await fetch(`${baseUrl}/api/v1/unknown`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.error.code, 'NOT_FOUND');
  assert.deepEqual(body.error.details, []);
});

test('malformed JSON returns a safe client error', async () => {
  const response = await fetch(`${baseUrl}/api/v1/unknown`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'INVALID_JSON');
  assert.deepEqual(body.error.details, []);
  assert.equal(JSON.stringify(body).includes('SyntaxError'), false);
});

test('migration startup applies and records the baseline migration', async () => {
  assert.ok(appliedMigrations.includes('0001-create-schema-migrations.sql'));
  const { rows } = await pool.query(
    'SELECT migration_id FROM public.schema_migrations WHERE migration_id = $1',
    ['0001-create-schema-migrations.sql'],
  );
  assert.equal(rows.length, 1);
});

test('migration reruns do not reapply recorded migrations', async () => {
  assert.deepEqual(await runMigrations(pool), []);
});
