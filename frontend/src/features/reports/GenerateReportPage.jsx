import { EmptyState } from '../../components/EmptyState.jsx';

export function GenerateReportPage() {
  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="eyebrow">WEEKLY REPORT</p>
          <h1>Generate a report</h1>
          <p className="page-subtitle">
            Choose a Monday–Sunday reporting period after your project is ready.
          </p>
        </div>
      </section>
      <EmptyState
        eyebrow="SETUP REQUIRED"
        title="Connect a project before generating a report"
        description="Report generation becomes available after a Jira project is configured and a complete refresh has been collected."
        actionLabel="Go to configuration"
        to="/configuration"
      />
    </div>
  );
}
