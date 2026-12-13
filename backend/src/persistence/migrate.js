import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './database.js';

const migrationsDirectory = fileURLToPath(
  new URL('./migrations/', import.meta.url),
);
const migrationFilenamePattern = /^\d{4}-[a-z0-9]+(?:-[a-z0-9]+)*\.sql$/;

async function runMigrations() {
  const filenames = (await readdir(migrationsDirectory))
    .filter((filename) => filename.endsWith('.sql'))
    .sort();

  if (filenames.length === 0 || filenames.some((name) => !migrationFilenamePattern.test(name))) {
    throw new Error('Migration files must use the format 0001-description.sql.');
  }

  const client = await pool.connect();
  const appliedMigrations = [];

  try {
    for (const filename of filenames) {
      const { rows } = await client.query(
        "SELECT to_regclass('public.schema_migrations') IS NOT NULL AS exists",
      );
      const hasTrackingTable = rows[0].exists;

      if (hasTrackingTable) {
        const applied = await client.query(
          'SELECT 1 FROM public.schema_migrations WHERE migration_id = $1',
          [filename],
        );
        if (applied.rows.length > 0) {
          continue;
        }
      } else if (filename !== filenames[0]) {
        throw new Error('The first migration must create the migration tracking table.');
      }

      const migrationSql = await readFile(
        path.join(migrationsDirectory, filename),
        'utf8',
      );
      await client.query('BEGIN');
      try {
        await client.query(migrationSql);
        await client.query(
          'INSERT INTO public.schema_migrations (migration_id) VALUES ($1)',
          [filename],
        );
        await client.query('COMMIT');
        appliedMigrations.push(filename);
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
    }
  } finally {
    client.release();
  }

  return appliedMigrations;
}

try {
  const appliedMigrations = await runMigrations();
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
