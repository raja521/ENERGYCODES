import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import StatTile from '../components/StatTile.jsx';
import Badge from '../components/Badge.jsx';
import ChartCard from '../components/ChartCard.jsx';
import ComplianceTrendChart, { trendColumns, trendRows } from '../components/charts/ComplianceTrendChart.jsx';
import VolumeChart, { volumeColumns, volumeRows } from '../components/charts/VolumeChart.jsx';
import RateByTypeChart, { rateColumns, rateRows } from '../components/charts/RateByTypeChart.jsx';
import { useAllPermits, useLocalPermits } from '../lib/permitStore.js';
import { complianceRate, formatPercent } from '../lib/analytics.js';
import { DASHBOARD_STATS, SYSTEM_STATUS, DATA_SOURCES } from '../data/index.js';

const STATE_ICON = { ok: 'check-circle', warn: 'alert', crit: 'x-circle' };

function SystemStatus() {
  const { activeSessions, licensedSessions, avgResponseMs, uptime } = SYSTEM_STATUS;
  const pct = Math.round((activeSessions / licensedSessions) * 100);

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>System status</h2>
          <p className="sub">Concurrency, responsiveness and integrations</p>
        </div>
        <span className="conn-badge inline">
          <span className="dot" />
          Systems nominal
        </span>
      </div>
      <div className="card-body">
        <div className="meter">
          <div className="meter-track">
            <div className="meter-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="meter-caption">
            <span>{activeSessions} of {licensedSessions} concurrent sessions</span>
            <span>{pct}%</span>
          </div>
        </div>

        <ul className="status-list" style={{ marginTop: '1rem' }}>
          <li>
            <span className="k"><Icon name="clock" size={15} /> Average response</span>
            <span className="v">{avgResponseMs} ms</span>
          </li>
          <li>
            <span className="k"><Icon name="shield" size={15} /> Uptime (90 days)</span>
            <span className="v">{uptime}</span>
          </li>
          {DATA_SOURCES.systems.map(system => (
            <li key={system.name}>
              <span className="k">
                <Icon name="plug" size={15} /> {system.name}
                <span className="k-sub">{system.role}</span>
              </span>
              <span className="v">
                <span className={`badge ${system.state === 'ok' ? 'compliant' : 'review'}`}>
                  <Icon name={STATE_ICON[system.state]} size={14} />
                  {system.detail}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <p className="hint" style={{ marginTop: '.85rem' }}>{DATA_SOURCES.note}</p>
      </div>
    </section>
  );
}

function RecentPermits({ permits, localCount }) {
  const recent = useMemo(
    () => [...permits].sort((a, b) => b.submitted.localeCompare(a.submitted)).slice(0, 6),
    [permits]
  );

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>Recent submissions</h2>
          <p className="sub">
            Six most recent permit intakes
            {localCount > 0 && ` · includes ${localCount} entered in this browser`}
          </p>
        </div>
        <Link className="btn secondary small" to="/permits">
          View all records <Icon name="chevron-right" size={16} />
        </Link>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th scope="col"><span className="th-label">Permit</span></th>
              <th scope="col"><span className="th-label">Address</span></th>
              <th scope="col"><span className="th-label">Project type</span></th>
              <th scope="col"><span className="th-label">Submitted</span></th>
              <th scope="col"><span className="th-label">Status</span></th>
            </tr>
          </thead>
          <tbody>
            {recent.map(p => (
              <tr key={p.id} className={p.local ? 'is-local' : undefined}>
                <th scope="row" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {p.id}
                  {p.local && <span className="chip local">Local</span>}
                </th>
                <td>{p.address}</td>
                <td>{p.projectType}</td>
                <td className="num">{p.submitted}</td>
                <td><Badge status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Dashboard() {
  const s = DASHBOARD_STATS;
  const permits = useAllPermits();
  const localRecords = useLocalPermits();

  /* The headline figures are department-wide samples; records entered in this
     browser are added on top so a demo entry visibly moves the count. */
  const processed = s.permitsProcessed + localRecords.length;
  const loadedRate = complianceRate(permits);

  return (
    <div className="view">
      <div className="view-head">
        <p className="eyebrow">Overview</p>
        <h1>Energy code compliance dashboard</h1>
        <p className="lede">
          Department-wide intake volume, first-review compliance rates, and the code
          sections driving the most rework. Figures cover the trailing twelve months.
        </p>
      </div>

      <div className="grid grid-stats" style={{ marginBottom: '1.15rem' }}>
        <StatTile
          icon="doc" label="Permits processed"
          value={processed.toLocaleString()}
          delta={s.permitsDelta}
        />
        <StatTile
          icon="check-circle" label="Compliance rate (first review)"
          value={`${s.complianceRate}%`}
          delta={s.complianceDelta} deltaSuffix=" pts"
        />
        <StatTile
          icon="clock" label="Average review time"
          value={`${s.avgReviewDays} days`}
          delta={s.reviewDelta} deltaSuffix=" days"
        />
        <StatTile
          icon="alert" label="Open correction items"
          value={s.openItems}
          foot="Awaiting applicant response"
        />
      </div>

      <div className="grid" style={{ marginBottom: '1.15rem' }}>
        <ChartCard
          title="Compliance rate at first review"
          sub="By project category, trailing twelve months"
          caption="Higher is better. Commercial alterations trail the other categories throughout the period."
          columns={trendColumns}
          rows={trendRows}
        >
          <ComplianceTrendChart />
        </ChartCard>
      </div>

      <div className="grid grid-2-even" style={{ marginBottom: '1.15rem' }}>
        <ChartCard
          title="Permit volume by review outcome"
          sub="All project types, monthly"
          caption="Bar height is total monthly volume; segments show the first-review outcome."
          columns={volumeColumns}
          rows={volumeRows}
        >
          <VolumeChart />
        </ChartCard>

        <ChartCard
          title="Compliance rate by project type"
          sub="Current quarter"
          caption="Commercial alterations show the widest gap to target."
          columns={rateColumns}
          rows={rateRows}
        >
          <RateByTypeChart />
        </ChartCard>
      </div>

      <div className="grid grid-2" style={{ marginBottom: '1.15rem' }}>
        <RecentPermits permits={permits} localCount={localRecords.length} />
        <SystemStatus />
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Detail-level record set</h2>
            <p className="sub">
              {permits.length} records are loaded in this demo
              {localRecords.length > 0 && `, ${localRecords.length} of them entered here`} —{' '}
              {formatPercent(loadedRate)} cleared first review
            </p>
          </div>
          <div className="btn-row">
            <Link className="btn secondary small" to="/reports">
              <Icon name="report" size={16} />
              Build a report
            </Link>
            <Link className="btn secondary small" to="/policy">
              <Icon name="policy" size={16} />
              Policy insights
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
