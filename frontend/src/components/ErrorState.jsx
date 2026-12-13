export function ErrorState({
  message,
  onRetry,
  retryLabel = 'Retry request',
  actionLabel = 'Retry',
  className = '',
}) {
  return (
    <div className={`request-error ${className}`.trim()} role="alert">
      <span>{message}</span>
      {onRetry && (
        <button
          aria-label={retryLabel}
          className="request-retry"
          onClick={onRetry}
          type="button"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
