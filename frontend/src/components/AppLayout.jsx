import { NavLink, Outlet } from 'react-router-dom';
import { BackendStatus } from './BackendStatus.jsx';

const navigationItems = [
  { to: '/', label: 'Dashboard', end: true, icon: '◫' },
  { to: '/configuration', label: 'Configuration', icon: '⚙' },
  { to: '/refresh-history', label: 'Refresh history', icon: '↻' },
  { to: '/reports/new', label: 'Generate report', icon: '＋' },
  { to: '/reports/review', label: 'Report review', icon: '▤' },
];

export function AppLayout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/" aria-label="Weekly Jira Status dashboard">
          <span className="brand-mark" aria-hidden="true">J</span>
          <span>
            <strong>Jira Status</strong>
            <small>Weekly workspace</small>
          </span>
        </NavLink>

        <p className="nav-heading">WORKSPACE</p>
        <nav className="primary-nav" aria-label="Primary navigation">
          {navigationItems.map(({ to, label, end, icon }) => (
            <NavLink
              className={({ isActive }) =>
                `nav-link${isActive ? ' active' : ''}`
              }
              end={end}
              key={to}
              to={to}
            >
              <span className="nav-icon" aria-hidden="true">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-note">
          <span className="note-dot" aria-hidden="true" />
          <p>Local prototype</p>
          <small>Reports stay on this machine until you choose to share them.</small>
        </div>
        <div className="sidebar-footer">JIRA · READ ONLY</div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-divider" aria-hidden="true">/</span>
            <strong>Weekly status</strong>
          </div>
          <BackendStatus />
        </header>
        <main className="main-content">
          <Outlet />
        </main>
        <footer className="page-footer">
          <span>Weekly Jira Status</span>
          <span>Read-only Jira access · Local review workflow</span>
        </footer>
      </div>
    </div>
  );
}
