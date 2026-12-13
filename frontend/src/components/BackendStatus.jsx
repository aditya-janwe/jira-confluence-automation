import { useEffect, useState } from 'react';
import { getBackendHealth } from '../services/backend-api.js';
import { ErrorState } from './ErrorState.jsx';
import { LoadingState } from './LoadingState.jsx';

export function BackendStatus() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: 'checking' });

  useEffect(() => {
    const controller = new AbortController();

    getBackendHealth({ signal: controller.signal })
      .then(() => setState({ status: 'connected' }))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState({
            status: 'unavailable',
            message:
              error instanceof Error
                ? error.message
                : 'The backend is unavailable. Start it, then retry.',
          });
        }
      });

    return () => controller.abort();
  }, [attempt]);

  if (state.status === 'checking') {
    return <LoadingState className="service-status-loading" label="Checking backend" />;
  }

  if (state.status === 'unavailable') {
    return (
      <div className="backend-status-error">
        <div className="service-status unavailable" role="status" aria-live="polite">
          <span className="service-status-dot" aria-hidden="true" />
          Backend unavailable
        </div>
        <ErrorState
          actionLabel="Retry"
          className="backend-retry"
          message={state.message}
          onRetry={() => setAttempt((currentAttempt) => currentAttempt + 1)}
          retryLabel="Retry backend health check"
        />
      </div>
    );
  }

  return (
    <div className="service-status connected" role="status" aria-live="polite">
      <span className="service-status-dot" aria-hidden="true" />
      Backend connected
    </div>
  );
}
