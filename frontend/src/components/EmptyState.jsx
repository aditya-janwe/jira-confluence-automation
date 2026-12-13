import { Link } from 'react-router-dom';

export function EmptyState({ eyebrow, title, description, actionLabel, to }) {
  return (
    <section className="empty-panel" aria-labelledby="empty-state-title">
      <div className="empty-art" aria-hidden="true">
        <span className="empty-art-page" />
        <span className="empty-art-line line-one" />
        <span className="empty-art-line line-two" />
        <span className="empty-art-check">✓</span>
      </div>
      <div className="empty-copy">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id="empty-state-title">{title}</h2>
        <p>{description}</p>
        {actionLabel && to && (
          <Link className="button button-primary" to={to}>
            {actionLabel}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </section>
  );
}
