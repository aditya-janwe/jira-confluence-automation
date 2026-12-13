import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="not-found-panel">
      <p className="eyebrow">PAGE NOT FOUND</p>
      <h1>We can’t find that page</h1>
      <p>Check the address, or return to the dashboard to continue.</p>
      <Link className="button button-primary" to="/">
        Go to dashboard <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
