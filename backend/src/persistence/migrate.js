import { pool } from './database.js';
import { runMigrations } from './migration-runner.js';

try {
  const appliedMigrations = await runMigrations(pool);
  console.log(
    appliedMigrations.length > 0
      ? `Applied migrations: ${appliedMigrations.join(', ')}`
      : 'Database schema is up to date.',
  );
} catch (error) {
  const errorCode =
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
      ? error.code
      : 'MIGRATION_FAILED';
  console.error('Database migration failed', { errorCode });
  process.exitCode = 1;
} finally {
  await pool.end();
}
