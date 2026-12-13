import { Link } from 'react-router-dom';

const overviewCards = [
  {
    label: 'PROJECT',
    value: 'Not configured',
    detail: 'Connect one Jira project to begin',
    icon: '◎',
    tone: 'violet',
  },
  {
    label: 'LATEST REFRESH',
    value: 'Not started',
    detail: 'Refresh status will appear here',
    icon: '↻',
    tone: 'blue',
  },
  {
    label: 'REPORT DRAFTS',
    value: 'None yet',
    detail: 'Your weekly reports will be listed here',
    icon: '▤',
    tone: 'amber',
  },
];

export function DashboardPage() {
  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <p className="eyebrow">YOUR PROJECT, AT A GLANCE</p>
          <h1>Good work starts with a clear picture.</h1>
          <p className="page-subtitle">
            Set up your Jira project to prepare a reliable weekly status report.
          </p>
        </div>
        <Link className="button button-primary" to="/configuration">
          Configure project <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className="overview-grid" aria-label="Project overview">
        {overviewCards.map((card) => (
          <article className="overview-card" key={card.label}>
            <div className={`card-icon ${card.tone}`} aria-hidden="true">
              {card.icon}
            </div>
            <p className="card-label">{card.label}</p>
            <h2>{card.value}</h2>
            <p className="card-detail">{card.detail}</p>
          </article>
        ))}
      </section>

      <section className="setup-panel" aria-labelledby="setup-title">
        <div className="setup-copy">
          <div className="setup-step">
            <span className="step-number">01</span>
            <span className="step-line" aria-hidden="true" />
            <span className="step-label">FIRST STEP</span>
          </div>
          <h2 id="setup-title">Bring your project into focus</h2>
          <p>
            Add your Jira site, project key, and reporting timezone. The app
            uses read-only access and keeps credentials on the backend.
          </p>
          <Link className="button button-dark" to="/configuration">
            Set up Jira connection <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="workflow-illustration" aria-hidden="true">
          <div className="illustration-orbit orbit-one" />
          <div className="illustration-orbit orbit-two" />
          <div className="illustration-card">
            <div className="illustration-card-top">
              <span />
              <span />
              <span />
            </div>
            <div className="illustration-card-body">
              <div className="illustration-avatar">J</div>
              <div className="illustration-lines">
                <i />
                <i />
              </div>
            </div>
            <div className="illustration-progress"><span /></div>
          </div>
          <span className="illustration-spark spark-one">✦</span>
          <span className="illustration-spark spark-two">✳</span>
        </div>
      </section>

      <section className="workflow-strip" aria-label="Report workflow">
        <div>
          <span className="workflow-number">1</span>
          <span><strong>Configure</strong><small>Connect your Jira project</small></span>
        </div>
        <span className="workflow-arrow" aria-hidden="true">→</span>
        <div>
          <span className="workflow-number muted">2</span>
          <span><strong>Refresh</strong><small>Collect the latest issue data</small></span>
        </div>
        <span className="workflow-arrow" aria-hidden="true">→</span>
        <div>
          <span className="workflow-number muted">3</span>
          <span><strong>Review</strong><small>Approve your weekly report</small></span>
        </div>
      </section>
    </div>
  );
}
