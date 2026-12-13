import { useEffect, useState } from 'react';
import { getBackendHealth } from '../services/backend-api.js';

export function BackendStatus() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    const controller = new AbortController();

    getBackendHealth({ signal: controller.signal })
      .then(() => setStatus('connected'))
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus('unavailable');
        }
      });

    return () => controller.abort();
  }, []);

  const labels = {
    checking: 'Checking backend',
    connected: 'Backend connected',
    unavailable: 'Backend unavailable',
  };

  return (
    <div className={`service-status ${status}`} role="status" aria-live="polite">
      <span className="service-status-dot" aria-hidden="true" />
      {labels[status]}
    </div>
  );
}
