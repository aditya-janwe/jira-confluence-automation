# Backend development and tests

The backend requires Node.js 24 and the local PostgreSQL service from the
repository's Docker Compose file.

Set a local database password and start PostgreSQL from PowerShell:

```powershell
$env:POSTGRES_PASSWORD = "choose-a-local-password"
docker compose up -d --wait database
$env:DATABASE_URL = "postgresql://jira_automation:choose-a-local-password@127.0.0.1:5432/jira_automation"
```

Install dependencies and run the test suite:

```powershell
Set-Location backend
npm ci
npm test
```

The integration suite creates a uniquely named temporary database using
`DATABASE_URL`, runs migrations and health/readiness checks against it, then
drops only that temporary database. The connection user must have permission
to create and drop databases. Jira credentials are not required.

Apply migrations to the configured database with `npm run migrate`; start the
API locally with `npm start`.
