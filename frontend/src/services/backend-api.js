export async function getBackendHealth({ signal } = {}) {
  const response = await fetch('/api/v1/health', {
    headers: { Accept: 'application/json' },
    signal,
  });

  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error('The backend returned an invalid response.');
  }

  if (!response.ok || body.status !== 'ok') {
    throw new Error('The backend health check failed.');
  }

  return body;
}
