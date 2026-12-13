const apiBasePath = '/api/v1';

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isAbortError(error) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'AbortError'
  );
}

export class ApiError extends Error {
  constructor({ status = null, code, message, details = [] }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function requestJson(path, options = {}) {
  if (path !== apiBasePath && !path.startsWith(`${apiBasePath}/`)) {
    throw new ApiError({
      code: 'INVALID_API_PATH',
      message: 'Requests must use the versioned local API.',
    });
  }

  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');

  let response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch (error) {
    if (options.signal?.aborted || isAbortError(error)) {
      throw error;
    }

    throw new ApiError({
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the backend. Start it, then retry.',
    });
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    throw new ApiError({
      status: response.status,
      code: 'INVALID_RESPONSE',
      message: 'The backend returned a non-JSON response. Check the API connection, then retry.',
    });
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new ApiError({
      status: response.status,
      code: 'INVALID_RESPONSE',
      message: 'The backend returned invalid JSON. Check the API connection, then retry.',
    });
  }

  if (!isRecord(body)) {
    throw new ApiError({
      status: response.status,
      code: 'INVALID_RESPONSE',
      message: 'The backend returned an unexpected response. Check the API connection, then retry.',
    });
  }

  if (!response.ok) {
    const apiError = isRecord(body.error) ? body.error : {};
    throw new ApiError({
      status: response.status,
      code:
        typeof apiError.code === 'string'
          ? apiError.code
          : 'API_ERROR',
      message:
        typeof apiError.message === 'string'
          ? apiError.message
          : `The request failed with status ${response.status}.`,
      details: Array.isArray(apiError.details) ? apiError.details : [],
    });
  }

  return body;
}

export function getBackendHealth({ signal } = {}) {
  return requestJson(`${apiBasePath}/health`, { signal }).then((body) => {
    if (body.status !== 'ok') {
      throw new ApiError({
        code: 'INVALID_RESPONSE',
        message: 'The backend returned an unexpected health response. Retry the check.',
      });
    }

    return body;
  });
}
