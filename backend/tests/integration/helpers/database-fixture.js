import { randomUUID } from 'node:crypto';
import pg from 'pg';

export async function createTestDatabase() {
  const adminConnectionString =
    process.env.TEST_DATABASE_ADMIN_URL ?? process.env.DATABASE_URL;
  if (!adminConnectionString) {
    throw new Error(
      'Set DATABASE_URL or TEST_DATABASE_ADMIN_URL to a local PostgreSQL connection with permission to create databases.',
    );
  }

  const databaseName = `jira_automation_test_${randomUUID().replaceAll('-', '')}`;
  const adminPool = new pg.Pool({
    connectionString: adminConnectionString,
    max: 1,
  });

  try {
    await adminPool.query(`CREATE DATABASE "${databaseName}"`);
  } catch (error) {
    await adminPool.end();
    throw new Error('Unable to create the isolated PostgreSQL test database.', {
      cause: error,
    });
  }

  const testDatabaseUrl = new URL(adminConnectionString);
  testDatabaseUrl.pathname = `/${databaseName}`;

  return {
    connectionString: testDatabaseUrl.toString(),
    async dispose() {
      try {
        await adminPool.query(
          `DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`,
        );
      } finally {
        await adminPool.end();
      }
    },
  };
}
