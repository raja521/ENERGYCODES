import { useState } from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import Icon from './components/Icon.jsx';
import ToastProvider, { useToast } from './components/Toasts.jsx';
import Dashboard from './views/Dashboard.jsx';
import IntakeForm from './views/IntakeForm.jsx';
import PermitList from './views/PermitList.jsx';
import Reports from './views/Reports.jsx';
import PolicyInsights from './views/PolicyInsights.jsx';
import Guidance from './views/Guidance.jsx';
import { clearAll, storageSummary, formatBytes, STORAGE_OK } from './lib/storage.js';
import { useLocalPermits } from './lib/permitStore.js';
import { DATA_SOURCES } from './data/index.js';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/intake', label: 'Data intake', icon: 'form' },
  { to: '/permits', label: 'Permit records', icon: 'list' },
  { to: '/reports', label: 'Reports', icon: 'report' },
  { to: '/policy', label: 'Policy insights', icon: 'policy' },
  { to: '/guidance', label: 'Public guidance', icon: 'lightbulb' }
];

/* Names the upstream systems the production tool would read from. Expanding
   it shows each connection and its role — enough to make the integration
   story concrete without implying any of it is wired up. */
function DataSourceBadge() {
  const [open, setOpen] = useState(false);

  return (
    <div className="source-badge">
      <button
        type="button"
        className="conn-badge as-button"
        aria-expanded={open}
        aria-controls="source-detail"
        onClick={() => setOpen(v => !v)}
      >
        <Icon name="database" size={14} />
        <span>Connected: {DATA_SOURCES.label}</span>
        <Icon name={open ? 'sort-asc' : 'sort-desc'} size={11} />
      </button>

      {open && (
        <div className="source-detail" id="source-detail">
          <h2>Data sources</h2>
          <ul>
            {DATA_SOURCES.systems.map(system => (
              <li key={system.name}>
                <span className={`badge ${system.state === 'ok' ? 'compliant' : 'review'}`}>
                  <Icon name={system.state === 'ok' ? 'check-circle' : 'alert'} size={13} />
                  {system.state === 'ok' ? 'Connected' : 'Queued'}
                </span>
                <span className="s-name">{system.name}</span>
                <span className="s-role">{system.role}</span>
                <span className="s-detail">{system.detail}</span>
              </li>
            ))}
          </ul>
          <p className="s-note">{DATA_SOURCES.note}</p>
        </div>
      )}
    </div>
  );
}

function Header() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand-mark">
          <span className="seal">
            <Icon name="leaf" size={24} />
          </span>
          <div className="brand-text">
            <p className="agency">Montgomery County · Dept. of Permitting Services</p>
            <p className="product">Energy Code Data Intake &amp; Reporting Tool</p>
          </div>
        </div>
        <div className="header-flags">
          <span className="tag-mock">Demo data</span>
          <DataSourceBadge />
          <span className="conn-badge">
            <span className="dot" />
            Systems nominal
          </span>
        </div>
      </div>
    </header>
  );
}

function Nav() {
  return (
    <nav className="site-nav" aria-label="Primary">
      <div className="nav-inner">
        {/* NavLink sets aria-current="page" on the active route, which is
            exactly what the stylesheet already targets. */}
        {NAV.map(item => (
          <NavLink key={item.to} to={item.to}>
            <Icon name={item.icon} size={17} />
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

/* Makes the local-only nature of the demo visible, and gives a presenter one
   button to get back to a clean slate between runs. */
function StoragePanel() {
  const localRecords = useLocalPermits();
  const summary = storageSummary();
  const toast = useToast();

  function reset() {
    if (!window.confirm('Clear every saved record, draft, filter and report from this browser?')) return;
    clearAll();
    toast('Browser storage cleared — reloading', 'refresh');
    setTimeout(() => window.location.reload(), 400);
  }

  if (!STORAGE_OK) {
    return <span>Browser storage unavailable — nothing will be remembered between reloads.</span>;
  }

  return (
    <span className="storage-panel">
      <Icon name="database" size={14} />
      Saved in this browser: {localRecords.length} permit record{localRecords.length === 1 ? '' : 's'},
      {' '}{summary.keys} setting{summary.keys === 1 ? '' : 's'} ({formatBytes(summary.bytes)})
      <button type="button" className="link-btn" onClick={reset}>Clear all demo data</button>
    </span>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span>Energy Code Data Intake &amp; Reporting Tool — frontend demo (RFP #1192419)</span>
        <StoragePanel />
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <a className="skip-link" href="#main">Skip to main content</a>
      <p className="demo-banner">
        <strong>Demonstration build.</strong> All permits, metrics and charts use
        representative sample data. Anything you enter is stored in this browser only.
      </p>
      <Header />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/intake" element={<IntakeForm />} />
          <Route path="/permits" element={<PermitList />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/policy" element={<PolicyInsights />} />
          <Route path="/guidance" element={<Guidance />} />
          {/* The reporting and policy screens used to share one route. */}
          <Route path="/reporting" element={<Navigate to="/policy" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
      <Footer />
    </ToastProvider>
  );
}
