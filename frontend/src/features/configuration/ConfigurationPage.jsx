import { EmptyState } from '../../components/EmptyState.jsx';

export function ConfigurationPage() {
  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="eyebrow">PROJECT SETTINGS</p>
          <h1>Configuration</h1>
          <p className="page-subtitle">
            Set the project scope and reporting timezone for your weekly report.
          </p>
        </div>
      </section>
      <EmptyState
        eyebrow="NOT CONFIGURED"
        title="Your Jira project is not connected yet"
        description="Configuration editing is not implemented in this prototype phase. Jira credentials are supplied to the backend and are never entered here."
      />
      <aside className="info-note">
        <span aria-hidden="true">ⓘ</span>
        <p>
          The report uses one Jira project and Monday–Sunday reporting weeks.
          Your selected IANA timezone will be shown here once configured.
        </p>
      </aside>
    </div>
  );
}
