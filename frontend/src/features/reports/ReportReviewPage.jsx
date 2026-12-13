import { EmptyState } from '../../components/EmptyState.jsx';

export function ReportReviewPage() {
  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="eyebrow">HUMAN REVIEW</p>
          <h1>Report review</h1>
          <p className="page-subtitle">
            Check report content before downloading a reviewed Markdown copy.
          </p>
        </div>
      </section>
      <EmptyState
        eyebrow="NOTHING TO REVIEW"
        title="Your report drafts will appear here"
        description="There are no generated reports yet. Reports remain local and are not published or emailed."
        actionLabel="View dashboard"
        to="/"
      />
    </div>
  );
}
