import { useMemo } from 'react';
import Icon from '../components/Icon.jsx';
import StatTile from '../components/StatTile.jsx';
import ChartCard from '../components/ChartCard.jsx';
import { useToast } from '../components/Toasts.jsx';
import RateByTypeChart, { rateColumns, rateRows } from '../components/charts/RateByTypeChart.jsx';
import usePersistentState from '../lib/usePersistentState.js';
import { KEYS } from '../lib/storage.js';
import { useAllPermits } from '../lib/permitStore.js';
import { downloadPdf, downloadCsv, stamped } from '../lib/exporters.js';
import { sectionCounts } from '../lib/analytics.js';
import { TOP_REJECTED, DASHBOARD_STATS } from '../data/index.js';

/* Where a recommendation sits in the County's adoption process. Tracked per
   section and kept in this browser, so a demo can walk through triage without
   a backend behind it. */
const TRACK_STAGES = [
  { key: 'new', label: 'Not triaged', cls: 'neutral' },
  { key: 'reviewing', label: 'Under review', cls: 'review' },
  { key: 'drafted', label: 'Amendment drafted', cls: 'review' },
  { key: 'committee', label: 'With advisory committee', cls: 'review' },
  { key: 'adopted', label: 'Adopted', cls: 'compliant' },
  { key: 'declined', label: 'Not pursued', cls: 'rejected' }
];

const stageMeta = key => TRACK_STAGES.find(s => s.key === key) ?? TRACK_STAGES[0];

function PolicyCard({ item, observed, tracking, onStage, onNote }) {
  const stage = stageMeta(tracking.stage);

  return (
    <article className="card policy-card" style={{ marginBottom: '1.15rem' }}>
      <div className="p-left">
        <p className="p-section-code">{item.section}</p>
        <p className="p-section-title">{item.title}</p>

        <div className="p-metric">
          <div className="n">{item.count}</div>
          <div className="l">citations, trailing 12 months</div>
        </div>

        <div className="p-metric">
          <span className="chip">{item.scope}</span>{' '}
          <span className="chip">{item.trend}</span>
        </div>

        {observed > 0 && (
          <p className="hint" style={{ marginTop: '.5rem' }}>
            {observed} citation{observed === 1 ? '' : 's'} on the records loaded in
            this demo, including anything you entered.
          </p>
        )}

        <div className="p-track no-print">
          <label htmlFor={`stage-${item.section}`}>Adoption status</label>
          <select
            id={`stage-${item.section}`}
            value={tracking.stage}
            onChange={e => onStage(e.target.value)}
          >
            {TRACK_STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </div>

        <p className="p-track-badge">
          <span className={`badge ${stage.cls}`}>
            <Icon name={stage.key === 'adopted' ? 'check-circle' : stage.key === 'declined' ? 'x-circle' : 'clock'} size={14} />
            {stage.label}
          </span>
        </p>
      </div>

      <div className="p-right">
        <div className="p-block">
          <h4>Why it is cited</h4>
          <p>{item.reason}</p>
        </div>

        <div className="p-block">
          <h4>Root cause</h4>
          <p>{item.rootCause}</p>
        </div>

        <div className="p-block">
          <h4>Recommended amendment</h4>
          <div className="amendment">
            <q>{item.amendment}</q>
          </div>
        </div>

        <div className="p-block">
          <h4>Expected impact</h4>
          <ul className="impact-list">
            {item.impact.map(i => (
              <li key={i}>
                <Icon name="check" size={16} />
                {i}
              </li>
            ))}
          </ul>
        </div>

        <div className="p-block">
          <h4>
            <label htmlFor={`note-${item.section}`}>Staff note</label>
          </h4>
          <textarea
            id={`note-${item.section}`}
            className="p-note"
            rows={2}
            placeholder="Who is drafting this, target committee date, blockers…"
            value={tracking.note}
            onChange={e => onNote(e.target.value)}
          />
          {tracking.note.trim() && (
            <p className="hint">Saved in this browser as you type.</p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function PolicyInsights() {
  /* { scope, tracking: { [section]: { stage, note } } } */
  const [state, setState, resetState] = usePersistentState(KEYS.policy, {
    scope: 'all',
    tracking: {}
  });
  const permits = useAllPermits();
  const toast = useToast();

  const visible = useMemo(
    () => (state.scope === 'all' ? TOP_REJECTED : TOP_REJECTED.filter(t => t.scope === state.scope)),
    [state.scope]
  );

  /* Citation counts observed on the records actually loaded, as a cross-check
     against the curated trailing-twelve-month figures. */
  const observed = useMemo(() => {
    const map = new Map(sectionCounts(permits).map(s => [s.section, s.count]));
    return map;
  }, [permits]);

  const tracking = section => state.tracking[section] ?? { stage: 'new', note: '' };

  /* Reads the previous entry off the updater's state rather than the render's,
     so a status change and a note keystroke in the same tick cannot clobber
     each other. */
  function update(section, patch) {
    setState(s => ({
      ...s,
      tracking: {
        ...s.tracking,
        [section]: { stage: 'new', note: '', ...s.tracking[section], ...patch }
      }
    }));
  }

  const totalCitations = TOP_REJECTED.reduce((sum, t) => sum + t.count, 0);
  const rejected = permits.filter(p => p.status === 'rejected').length;
  const adopted = TOP_REJECTED.filter(t => tracking(t.section).stage === 'adopted').length;
  const inFlight = TOP_REJECTED.filter(t =>
    ['reviewing', 'drafted', 'committee'].includes(tracking(t.section).stage)).length;

  const sectionColumns = ['Code section', 'Requirement', 'Scope', 'Citations', 'Quarter-over-quarter', 'Adoption status'];
  const sectionRows = TOP_REJECTED.map(t => [
    t.section, t.title, t.scope, t.count, t.trend, stageMeta(tracking(t.section).stage).label
  ]);

  function handlePdf() {
    downloadPdf(stamped('energy-code-amendment-package', 'pdf'), {
      title: 'Recommended energy code amendments',
      subtitle: 'Montgomery County · Department of Permitting Services',
      meta: [
        ['Scope', state.scope === 'all' ? 'All scopes' : state.scope],
        ['Sections included', String(visible.length)],
        ['Adopted to date', String(adopted)],
        ['In progress', String(inFlight)],
        ['Generated', new Date().toLocaleString()]
      ],
      blocks: [
        { heading: 'Summary' },
        {
          table: {
            columns: ['Section', 'Requirement', 'Citations', 'Status'],
            weights: [1.8, 5.4, 1.4, 2.4],
            rows: visible.map(t => [
              t.section, t.title, String(t.count), stageMeta(tracking(t.section).stage).label
            ])
          }
        },
        ...visible.flatMap(item => {
          const track = tracking(item.section);
          return [
            { rule: true },
            { heading: `${item.section} — ${item.title}` },
            { keyValues: [
              ['Scope', item.scope],
              ['Citations (12 months)', String(item.count)],
              ['Quarter-over-quarter', item.trend],
              ['Adoption status', stageMeta(track.stage).label]
            ] },
            { paragraph: `Why it is cited: ${item.reason}` },
            { paragraph: `Root cause: ${item.rootCause}` },
            { paragraph: `Recommended amendment: ${item.amendment}` },
            { bullets: item.impact },
            ...(track.note.trim() ? [{ paragraph: `Staff note: ${track.note.trim()}` }] : [])
          ];
        }),
        { rule: true },
        {
          paragraph:
            'Produced by the Energy Code Data Intake and Reporting Tool demonstration build. ' +
            'Amendment text is illustrative and has not been reviewed by County counsel.'
        }
      ],
      footer: 'Sample data - demonstration build'
    });
    toast('Amendment package downloaded as PDF', 'download');
  }

  function handleCsv() {
    downloadCsv(
      stamped('energy-code-amendments', 'csv'),
      ['Section', 'Requirement', 'Scope', 'Citations', 'Trend', 'Root cause', 'Recommended amendment', 'Adoption status', 'Staff note'],
      visible.map(t => [
        t.section, t.title, t.scope, t.count, t.trend, t.rootCause, t.amendment,
        stageMeta(tracking(t.section).stage).label, tracking(t.section).note
      ])
    );
    toast('Amendment table exported to CSV', 'download');
  }

  function handleResetTracking() {
    if (!window.confirm('Clear the adoption status and staff notes saved in this browser?')) return;
    resetState();
    toast('Policy tracking cleared', 'trash');
  }

  return (
    <div className="view">
      <div className="view-head">
        <p className="eyebrow">Policy insights</p>
        <h1>Where the code creates rework</h1>
        <p className="lede">
          The sections below account for the majority of first-review rejections. Each
          entry pairs the observed cause with a specific, adoptable amendment — the
          bridge from reporting data to code policy. Set a status and add a staff note
          to track what happens next.
        </p>
      </div>

      <div className="grid grid-stats" style={{ marginBottom: '1.15rem' }}>
        <StatTile icon="policy" label="Sections under review" value={TOP_REJECTED.length} foot="Highest-frequency citations" />
        <StatTile icon="alert" label="Total citations" value={totalCitations} foot="Trailing twelve months" />
        <StatTile icon="megaphone" label="Amendments in progress" value={inFlight} foot={`${adopted} marked adopted`} />
        <StatTile icon="clock" label="Average review time" value={`${DASHBOARD_STATS.avgReviewDays} days`} delta={DASHBOARD_STATS.reviewDelta} deltaSuffix=" days" />
      </div>

      <div className="grid" style={{ marginBottom: '1.15rem' }}>
        <ChartCard
          title="Compliance rate by project type"
          sub="Current quarter — where amendments would land hardest"
          caption="Commercial alterations carry the lowest rate and the largest share of citations below."
          columns={rateColumns}
          rows={rateRows}
        >
          <RateByTypeChart />
        </ChartCard>
      </div>

      <section className="card" style={{ marginBottom: '1.15rem' }}>
        <div className="card-head">
          <div>
            <h2>Most-cited code sections</h2>
            <p className="sub">
              Ranked by citation count, trailing twelve months · {rejected} rejected
              records currently loaded
            </p>
          </div>
          <div className="btn-row no-print">
            {['all', 'Commercial', 'Residential'].map(s => (
              <button
                key={s}
                type="button"
                className={state.scope === s ? 'btn small' : 'btn secondary small'}
                aria-pressed={state.scope === s}
                onClick={() => setState(v => ({ ...v, scope: s }))}
              >
                {s === 'all' ? 'All scopes' : s}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="data">
            <caption className="visually-hidden">Most-cited code sections with citation counts.</caption>
            <thead>
              <tr>
                {sectionColumns.map(c => (
                  <th key={c} scope="col"><span className="th-label">{c}</span></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sectionRows.map(row => (
                <tr key={row[0]}>
                  <th scope="row" className="num">{row[0]}</th>
                  <td>{row[1]}</td>
                  <td>{row[2]}</td>
                  <td className="num">{row[3]}</td>
                  <td className="num">{row[4]}</td>
                  <td>{row[5]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-actions no-print">
          <p className="result-count">
            {visible.length} recommendation{visible.length === 1 ? '' : 's'} in the
            selected scope
          </p>
          <div className="btn-row">
            <button type="button" className="btn secondary small" onClick={handleCsv}>
              <Icon name="download" size={16} />
              Export CSV
            </button>
            <button type="button" className="btn secondary small" onClick={handlePdf}>
              <Icon name="doc" size={16} />
              Amendment package (PDF)
            </button>
            <button type="button" className="btn ghost small danger" onClick={handleResetTracking}>
              <Icon name="refresh" size={15} />
              Clear tracking
            </button>
          </div>
        </div>
      </section>

      <h2 style={{ margin: '1.75rem 0 1rem' }}>
        Recommended amendments
        <span className="visually-hidden">
          {state.scope === 'all' ? ', all scopes' : `, ${state.scope} only`}
        </span>
      </h2>

      {visible.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Icon name="policy" size={40} />
            <p>No sections match the selected scope.</p>
          </div>
        </div>
      ) : (
        visible.map(item => (
          <PolicyCard
            key={item.section}
            item={item}
            observed={observed.get(item.section) ?? 0}
            tracking={tracking(item.section)}
            onStage={stage => update(item.section, { stage })}
            onNote={note => update(item.section, { note })}
          />
        ))
      )}

      <div className="alert info no-print">
        <Icon name="info" size={20} />
        <div>
          <h3>How to use this page</h3>
          <p>
            Each amendment is written to be lifted directly into the County submission
            checklist or a clarification bulletin. Download the amendment package for a
            committee handout, or use your browser's print function — navigation and
            controls are hidden in print. Statuses and staff notes are stored in this
            browser only.
          </p>
        </div>
      </div>
    </div>
  );
}
