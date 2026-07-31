import { useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';
import StatTile from '../components/StatTile.jsx';
import ChartCard from '../components/ChartCard.jsx';
import Badge from '../components/Badge.jsx';
import { useToast } from '../components/Toasts.jsx';
import VolumeChart, { volumeColumns, volumeRowsFor } from '../components/charts/VolumeChart.jsx';
import RateByTypeChart, { rateColumns, rateRowsFor } from '../components/charts/RateByTypeChart.jsx';
import OutcomeMixChart, { outcomeColumns, outcomeRowsFor } from '../components/charts/OutcomeMixChart.jsx';
import usePersistentState from '../lib/usePersistentState.js';
import { KEYS } from '../lib/storage.js';
import { useAllPermits } from '../lib/permitStore.js';
import { downloadCsv, downloadPdf, stamped } from '../lib/exporters.js';
import {
  filterPermits, outcomeCounts, complianceRate, avgReviewDays, totalArea,
  volumeByMonth, rateByProjectType, sectionCounts, reviewerLoad,
  statusLabel, describeMonths, formatPercent, formatDays
} from '../lib/analytics.js';
import { CODE_CYCLES, PROJECT_TYPES, STATUS_META } from '../data/index.js';

/* ISO date helpers — the date inputs speak YYYY-MM-DD. */
const iso = d => [
  d.getFullYear(),
  String(d.getMonth() + 1).padStart(2, '0'),
  String(d.getDate()).padStart(2, '0')
].join('-');

function monthsAgo(n) {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return iso(d);
}

const defaultPrefs = () => ({
  from: monthsAgo(12),
  to: iso(new Date()),
  codeCycle: 'all',
  projectType: 'all',
  status: 'all',
  title: 'Energy code compliance summary',
  audience: 'Code advisory committee',
  notes: ''
});

const QUICK_RANGES = [
  { label: 'Last 3 months', months: 3 },
  { label: 'Last 6 months', months: 6 },
  { label: 'Last 12 months', months: 12 },
  { label: 'All time', months: null }
];

export default function Reports() {
  const [prefs, setPrefs, resetPrefs] = usePersistentState(KEYS.reportPrefs, defaultPrefs());
  const [presets, setPresets] = usePersistentState(KEYS.reportPresets, []);
  const [presetName, setPresetName] = useState('');
  const permits = useAllPermits();
  const toast = useToast();

  const set = (key, value) => setPrefs(p => ({ ...p, [key]: value }));

  const scoped = useMemo(() => filterPermits(permits, prefs), [permits, prefs]);

  const measures = useMemo(() => {
    const months = volumeByMonth(scoped);
    return {
      counts: outcomeCounts(scoped),
      rate: complianceRate(scoped),
      reviewDays: avgReviewDays(scoped),
      area: totalArea(scoped),
      months,
      byType: rateByProjectType(scoped),
      sections: sectionCounts(scoped),
      reviewers: reviewerLoad(scoped),
      period: describeMonths(months.map(m => m.month))
    };
  }, [scoped]);

  const rangeLabel = `${prefs.from || 'earliest'} to ${prefs.to || 'latest'}`;

  function applyQuickRange(months) {
    setPrefs(p => ({
      ...p,
      from: months == null ? '' : monthsAgo(months),
      to: months == null ? '' : iso(new Date())
    }));
  }

  /* ------------------------------------------------------------ presets -- */

  function savePreset(e) {
    e.preventDefault();
    const name = presetName.trim();
    if (!name) return;
    const entry = { name, savedAt: new Date().toISOString(), prefs };
    setPresets(list => [entry, ...list.filter(p => p.name !== name)].slice(0, 12));
    setPresetName('');
    toast(`Report “${name}” saved to this browser`, 'bookmark');
  }

  function loadPreset(preset) {
    setPrefs({ ...defaultPrefs(), ...preset.prefs });
    toast(`Report “${preset.name}” loaded`, 'bookmark');
  }

  function deletePreset(name) {
    setPresets(list => list.filter(p => p.name !== name));
    toast(`Report “${name}” deleted`, 'trash');
  }

  /* ------------------------------------------------------------ exports -- */

  function pdfDoc() {
    return {
      title: prefs.title.trim() || 'Energy code compliance summary',
      subtitle: 'Montgomery County · Department of Permitting Services',
      meta: [
        ['Reporting period', rangeLabel],
        ['Months covered', measures.period],
        ['Code cycle', prefs.codeCycle === 'all' ? 'All cycles' : prefs.codeCycle],
        ['Project type', prefs.projectType === 'all' ? 'All project types' : prefs.projectType],
        ['Review outcome', prefs.status === 'all' ? 'All outcomes' : statusLabel(prefs.status)],
        ['Prepared for', prefs.audience.trim() || 'Internal use'],
        ['Generated', new Date().toLocaleString()]
      ],
      blocks: [
        { heading: 'Key measures' },
        {
          keyValues: [
            ['Permits in range', String(scoped.length)],
            ['Compliant at first review', `${measures.counts.compliant}`],
            ['Needing review', `${measures.counts.review}`],
            ['Rejected', `${measures.counts.rejected}`],
            ['First-review compliance rate', formatPercent(measures.rate)],
            ['Average review time', formatDays(measures.reviewDays)],
            ['Total conditioned area', `${measures.area.toLocaleString()} sq ft`]
          ]
        },
        ...(prefs.notes.trim()
          ? [{ heading: 'Analyst notes' }, { paragraph: prefs.notes.trim() }]
          : []),
        { heading: 'Volume by month and review outcome' },
        {
          table: {
            columns: volumeColumns,
            weights: [3, 2, 2.4, 2, 2],
            rows: volumeRowsFor(measures.months).map(r => r.map(String))
          }
        },
        { heading: 'Compliance rate by project type' },
        {
          table: {
            columns: ['Project type', 'Permits', 'Compliance rate'],
            weights: [5, 2, 3],
            rows: measures.byType.map(r => [r.name, String(r.count), `${r.rate}%`])
          }
        },
        { heading: 'Most-cited code sections in range' },
        measures.sections.length
          ? {
            table: {
              columns: ['Section', 'Requirement', 'Citations'],
              weights: [2, 6.5, 1.8],
              rows: measures.sections.map(s => [s.section, s.title, String(s.count)])
            }
          }
          : { paragraph: 'No code sections were cited on the records in this range.' },
        { rule: true },
        {
          paragraph:
            'Produced by the Energy Code Data Intake and Reporting Tool demonstration build. ' +
            'Figures are representative sample data plus any records entered locally in this browser. ' +
            'This document is a formatting stub and is not an official County record.'
        }
      ],
      footer: 'Sample data - demonstration build'
    };
  }

  function handlePdf() {
    downloadPdf(stamped('energy-code-report', 'pdf'), pdfDoc());
    toast('Report summary downloaded as PDF', 'download');
  }

  function handleCsv() {
    const columns = ['Section', 'Metric', 'Value'];
    const rows = [
      ['Scope', 'Reporting period', rangeLabel],
      ['Scope', 'Code cycle', prefs.codeCycle === 'all' ? 'All cycles' : prefs.codeCycle],
      ['Scope', 'Project type', prefs.projectType === 'all' ? 'All project types' : prefs.projectType],
      ['Scope', 'Review outcome', prefs.status === 'all' ? 'All outcomes' : statusLabel(prefs.status)],
      ['Measures', 'Permits in range', scoped.length],
      ['Measures', 'First-review compliance rate', formatPercent(measures.rate)],
      ['Measures', 'Average review time', formatDays(measures.reviewDays)],
      ['Measures', 'Total conditioned area (sq ft)', measures.area],
      ...Object.entries(measures.counts).map(([k, v]) => ['Outcomes', statusLabel(k), v]),
      ...measures.months.map(m => [
        'Monthly volume', m.month,
        `compliant ${m.compliant}; review ${m.review}; rejected ${m.rejected}`
      ]),
      ...measures.byType.map(t => ['Compliance by project type', t.name, `${t.rate}% of ${t.count}`]),
      ...measures.sections.map(s => ['Cited sections', `${s.section} — ${s.title}`, s.count]),
      ...measures.reviewers.map(r => ['Reviewer load', r.reviewer, `${r.total} permits; ${r.compliant} compliant`])
    ];
    downloadCsv(stamped('energy-code-report', 'csv'), columns, rows);
    toast('Report data exported to CSV', 'download');
  }

  const hasData = scoped.length > 0;

  return (
    <div className="view">
      <div className="view-head">
        <p className="eyebrow">Reports</p>
        <h1>Build a compliance report</h1>
        <p className="lede">
          Choose a date range and a code cycle, and every figure below is recomputed
          from the records in scope — sample records and anything entered on the
          intake screen. Export the result as a spreadsheet or a PDF summary.
        </p>
      </div>

      <section className="card no-print" style={{ marginBottom: '1.15rem' }}>
        <div className="card-head">
          <div>
            <h2>Report parameters</h2>
            <p className="sub">Saved in this browser — the report reopens the way you left it</p>
          </div>
          <button type="button" className="btn ghost small" onClick={resetPrefs}>
            <Icon name="refresh" size={15} />
            Reset to defaults
          </button>
        </div>

        <div className="card-body">
          <div className="btn-row" style={{ marginBottom: '1rem' }}>
            {QUICK_RANGES.map(r => (
              <button
                key={r.label}
                type="button"
                className="btn secondary small"
                onClick={() => applyQuickRange(r.months)}
              >
                <Icon name="calendar" size={15} />
                {r.label}
              </button>
            ))}
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="r-from">Date from</label>
              <input id="r-from" type="date" value={prefs.from} onChange={e => set('from', e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="r-to">Date to</label>
              <input id="r-to" type="date" value={prefs.to} onChange={e => set('to', e.target.value)} />
            </div>

            <div className="field">
              <label htmlFor="r-cycle">Code cycle</label>
              <select id="r-cycle" value={prefs.codeCycle} onChange={e => set('codeCycle', e.target.value)}>
                <option value="all">All cycles</option>
                {CODE_CYCLES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="field">
              <label htmlFor="r-type">Project type</label>
              <select id="r-type" value={prefs.projectType} onChange={e => set('projectType', e.target.value)}>
                <option value="all">All project types</option>
                {PROJECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="field">
              <label htmlFor="r-status">Review outcome</label>
              <select id="r-status" value={prefs.status} onChange={e => set('status', e.target.value)}>
                <option value="all">All outcomes</option>
                {Object.entries(STATUS_META).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="r-audience">Prepared for</label>
              <input
                id="r-audience"
                type="text"
                placeholder="Code advisory committee"
                value={prefs.audience}
                onChange={e => set('audience', e.target.value)}
              />
            </div>

            <div className="full">
              <div className="field">
                <label htmlFor="r-title">Report title</label>
                <input
                  id="r-title"
                  type="text"
                  placeholder="Energy code compliance summary"
                  value={prefs.title}
                  onChange={e => set('title', e.target.value)}
                />
              </div>
            </div>

            <div className="full">
              <div className="field">
                <label htmlFor="r-notes">Analyst notes</label>
                <p className="hint" id="r-notes-hint">
                  Included in the PDF export. Saved as you type.
                </p>
                <textarea
                  id="r-notes"
                  aria-describedby="r-notes-hint"
                  placeholder="Context for the committee — what changed this quarter and why…"
                  value={prefs.notes}
                  onChange={e => set('notes', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="dialog-foot">
          <button type="button" className="btn secondary" onClick={handleCsv} disabled={!hasData}>
            <Icon name="download" size={16} />
            Export CSV
          </button>
          <button type="button" className="btn secondary" onClick={() => window.print()}>
            <Icon name="print" size={16} />
            Print
          </button>
          <button type="button" className="btn" onClick={handlePdf} disabled={!hasData}>
            <Icon name="doc" size={16} />
            Download PDF summary
          </button>
        </div>
      </section>

      <section className="card no-print" style={{ marginBottom: '1.15rem' }}>
        <div className="card-head">
          <div>
            <h2>Saved reports</h2>
            <p className="sub">Named parameter sets, kept in this browser</p>
          </div>
        </div>
        <div className="card-body">
          <form className="inline-form" onSubmit={savePreset}>
            <div className="field grow">
              <label htmlFor="preset-name">Name this report</label>
              <input
                id="preset-name"
                type="text"
                placeholder="Q3 commercial alterations"
                value={presetName}
                onChange={e => setPresetName(e.target.value)}
              />
            </div>
            <button type="submit" className="btn secondary" disabled={!presetName.trim()}>
              <Icon name="bookmark" size={16} />
              Save parameters
            </button>
          </form>

          {presets.length === 0 ? (
            <p className="hint" style={{ marginTop: '.85rem' }}>
              No saved reports yet. Save the current parameters to reopen this exact
              view later.
            </p>
          ) : (
            <ul className="preset-list">
              {presets.map(preset => (
                <li key={preset.name}>
                  <span className="k">
                    <Icon name="bookmark" size={15} />
                    <span>
                      <strong>{preset.name}</strong>
                      <span className="preset-meta">
                        {preset.prefs.from || 'earliest'} → {preset.prefs.to || 'latest'}
                        {preset.prefs.codeCycle !== 'all' && ` · ${preset.prefs.codeCycle}`}
                        {preset.prefs.projectType !== 'all' && ` · ${preset.prefs.projectType}`}
                      </span>
                    </span>
                  </span>
                  <span className="btn-row">
                    <button type="button" className="btn secondary small" onClick={() => loadPreset(preset)}>
                      Load
                    </button>
                    <button
                      type="button"
                      className="btn ghost small danger"
                      onClick={() => deletePreset(preset.name)}
                    >
                      <Icon name="trash" size={15} />
                      <span className="visually-hidden">Delete {preset.name}</span>
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="report-head">
        <h2>{prefs.title.trim() || 'Energy code compliance summary'}</h2>
        <p className="sub">
          {rangeLabel} · {prefs.codeCycle === 'all' ? 'all code cycles' : prefs.codeCycle}
          {prefs.projectType !== 'all' && ` · ${prefs.projectType}`}
          {prefs.status !== 'all' && ` · ${statusLabel(prefs.status)} only`}
          {prefs.audience.trim() && ` · prepared for ${prefs.audience.trim()}`}
        </p>
      </div>

      {!hasData ? (
        <div className="card">
          <div className="empty-state">
            <Icon name="report" size={40} />
            <p>No permit records fall inside the selected parameters.</p>
            <button type="button" className="btn secondary" onClick={resetPrefs}>
              Reset to the last twelve months
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-stats" style={{ marginBottom: '1.15rem' }}>
            <StatTile
              icon="doc" label="Permits in range"
              value={scoped.length}
              foot={measures.period}
            />
            <StatTile
              icon="check-circle" label="Compliance rate (first review)"
              value={formatPercent(measures.rate)}
              foot={`${measures.counts.compliant} of ${scoped.length} cleared first review`}
            />
            <StatTile
              icon="clock" label="Average review time"
              value={formatDays(measures.reviewDays)}
              foot="Business days from intake to first decision"
            />
            <StatTile
              icon="building" label="Conditioned area reviewed"
              value={`${Math.round(measures.area / 1000).toLocaleString()}k`}
              foot={`${measures.area.toLocaleString()} sq ft in scope`}
            />
          </div>

          <div className="grid grid-2-even" style={{ marginBottom: '1.15rem' }}>
            <ChartCard
              title="Permit volume by review outcome"
              sub="Records in range, by month of submission"
              caption="Bar height is the monthly total; segments show the first-review outcome."
              columns={volumeColumns}
              rows={volumeRowsFor(measures.months)}
            >
              <VolumeChart data={measures.months} height={280} />
            </ChartCard>

            <ChartCard
              title="Review outcome mix"
              sub="Share of records in range"
              caption="Rejections and review holds are the population the policy screen draws from."
              columns={outcomeColumns}
              rows={outcomeRowsFor(measures.counts)}
            >
              <OutcomeMixChart counts={measures.counts} height={280} />
            </ChartCard>
          </div>

          <div className="grid" style={{ marginBottom: '1.15rem' }}>
            <ChartCard
              title="Compliance rate by project type"
              sub="Computed from the records in range — types with no records are omitted"
              caption="Small sample sizes move these bars sharply; the record count is in the data table."
              columns={[...rateColumns, 'Permits']}
              rows={rateRowsFor(measures.byType).map((row, i) => [...row, measures.byType[i].count])}
            >
              <RateByTypeChart data={measures.byType} height={Math.max(180, measures.byType.length * 62)} />
            </ChartCard>
          </div>

          <div className="grid grid-2" style={{ marginBottom: '1.15rem' }}>
            <section className="card">
              <div className="card-head">
                <div>
                  <h2>Most-cited code sections</h2>
                  <p className="sub">Within the selected range</p>
                </div>
              </div>
              {measures.sections.length === 0 ? (
                <div className="empty-state">
                  <Icon name="check-circle" size={40} />
                  <p>No code sections were cited on records in this range.</p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data">
                    <caption className="visually-hidden">Cited code sections and citation counts.</caption>
                    <thead>
                      <tr>
                        <th scope="col"><span className="th-label">Section</span></th>
                        <th scope="col"><span className="th-label">Requirement</span></th>
                        <th scope="col"><span className="th-label">Citations</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {measures.sections.map(s => (
                        <tr key={s.section}>
                          <th scope="row" className="num">{s.section}</th>
                          <td>{s.title}</td>
                          <td className="num">{s.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="card">
              <div className="card-head">
                <div>
                  <h2>Reviewer workload</h2>
                  <p className="sub">Records in range per assigned reviewer</p>
                </div>
              </div>
              <div className="table-wrap">
                <table className="data">
                  <caption className="visually-hidden">Permits and compliance rate per reviewer.</caption>
                  <thead>
                    <tr>
                      <th scope="col"><span className="th-label">Reviewer</span></th>
                      <th scope="col"><span className="th-label">Permits</span></th>
                      <th scope="col"><span className="th-label">Compliant at first review</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {measures.reviewers.map(r => (
                      <tr key={r.reviewer}>
                        <th scope="row">{r.reviewer}</th>
                        <td className="num">{r.total}</td>
                        <td className="num">
                          {r.compliant} ({Math.round((r.compliant / r.total) * 100)}%)
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <section className="card">
            <div className="card-head">
              <div>
                <h2>Records included</h2>
                <p className="sub">{scoped.length} permit{scoped.length === 1 ? '' : 's'} in this report</p>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data">
                <caption className="visually-hidden">Permit records included in the report.</caption>
                <thead>
                  <tr>
                    <th scope="col"><span className="th-label">Permit</span></th>
                    <th scope="col"><span className="th-label">Address</span></th>
                    <th scope="col"><span className="th-label">Project type</span></th>
                    <th scope="col"><span className="th-label">Submitted</span></th>
                    <th scope="col"><span className="th-label">Outcome</span></th>
                  </tr>
                </thead>
                <tbody>
                  {[...scoped]
                    .sort((a, b) => b.submitted.localeCompare(a.submitted))
                    .map(p => (
                      <tr key={p.id} className={p.local ? 'is-local' : undefined}>
                        <th scope="row" className="num">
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
        </>
      )}

      <div className="alert info no-print" style={{ marginTop: '1.15rem' }}>
        <Icon name="info" size={20} />
        <div>
          <h3>About the PDF export</h3>
          <p>
            The PDF is generated in the browser and is deliberately a formatting
            stub — plain type, no County letterhead or seal. In production it would
            be replaced by the County's templated output. Nothing is uploaded:
            the file is assembled locally and handed straight to your downloads folder.
          </p>
        </div>
      </div>
    </div>
  );
}
