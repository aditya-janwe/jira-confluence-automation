export function LoadingState({ label, className = '' }) {
  return (
    <div
      className={`request-loading ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <span className="loading-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
