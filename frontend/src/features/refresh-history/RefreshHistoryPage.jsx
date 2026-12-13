import { EmptyState } from '../../components/EmptyState.jsx';

export function RefreshHistoryPage() {
  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="eyebrow">DATA HEALTH</p>
          <h1>Refresh history</h1>
          <p className="page-subtitle">
            Review when Jira data was collected and whether each snapshot is complete.
          </p>
        </div>
      </section>
      <EmptyState
        eyebrow="NO REFRESHES YET"
        title="Your refresh history will appear here"
        description="Connect a Jira project first. Each refresh will show its status, completion time, issue count, and any data-quality warnings."
      />
    </div>
  );
}
