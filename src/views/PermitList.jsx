import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import Badge from '../components/Badge.jsx';
import { useToast } from '../components/Toasts.jsx';
import usePersistentState from '../lib/usePersistentState.js';
import { KEYS } from '../lib/storage.js';
import { useAllPermits, useLocalPermits, removePermit, clearLocalPermits } from '../lib/permitStore.js';
import { downloadCsv, downloadPdf, stamped } from '../lib/exporters.js';
import { outcomeCounts, complianceRate, statusLabel } from '../lib/analytics.js';
import {
  PROJECT_TYPES, CODE_CYCLES, STATUS_META, CODE_SECTIONS
} from '../data/index.js';

const COLUMNS = [
  { key: 'id', label: 'Permit', sortable: true },
  { key: 'address', label: 'Address', sortable: true },
  { key: 'projectType', label: 'Project type', sortable: true },
  { key: 'codeCycle', label: 'Code cycle', sortable: true },
  { key: 'area', label: 'Area (sq ft)', sortable: true, num: true },
  { key: 'submitted', label: 'Submitted', sortable: true, num: true },
  { key: 'reviewer', label: 'Reviewer', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'actions', label: 'Detail', sortable: false }
];

const DEFAULT_PREFS = {
  query: '',
  status: 'all',
  projectType: 'all',
  codeCycle: 'all',
  source: 'all',
  sortKey: 'submitted',
  sortDir: 'desc'
};

/* Column set used by both the CSV and the PDF export, so the two files always
   describe the same records. */
const EXPORT_COLUMNS = [
  'Permit', 'Address', 'Project type', 'Code cycle', 'Compliance path',
  'Conditioned area (sq ft)', 'Date submitted', 'Reviewer', 'First-review outcome',
  'Review days', 'Cited sections', 'Envelope UA', 'HVAC', 'LPD (W/sq ft)',
  'Blower door (ACH50)', 'Duct leakage (CFM25/100 sq ft)', 'Energy cost savings (%)',
  'Source', 'Reviewer notes'
];

function exportRows(permits) {
  return permits.map(p => [
    p.id, p.address, p.projectType, p.codeCycle, p.path,
    p.area, p.submitted, p.reviewer, statusLabel(p.status),
    p.reviewDays ?? '', (p.sections || []).join('; '),
    p.metrics.envelopeUA ?? '', p.metrics.hvacEff || '', p.metrics.lpd ?? '',
    p.metrics.blowerDoor ?? '', p.metrics.ductLeak ?? '', p.metrics.energyCostSavings ?? '',
    p.local ? 'Entered in this browser' : 'Sample record',
    p.note || ''
  ]);
}

function RecordDialog({ permit, onClose, onDelete }) {
  const ref = useRef(null);

  /* showModal() rather than the `open` attribute: it gives focus trapping,
     inert background and Escape-to-close from the platform. */
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (permit && !dlg.open) dlg.showModal();
    if (!permit && dlg.open) dlg.close();
  }, [permit]);

  if (!permit) return null;
  const m = permit.metrics;

  const rows = [
    ['Project type', permit.projectType],
    ['Code cycle', permit.codeCycle],
    ['Compliance path', permit.path],
    ['Conditioned area', `${permit.area.toLocaleString()} sq ft`],
    ['Date submitted', permit.submitted],
    ['Assigned reviewer', permit.reviewer],
    ['Review time', permit.reviewDays != null ? `${permit.reviewDays} business days` : '—'],
    ['Envelope UA', m.envelopeUA ?? '—'],
    ['HVAC', m.hvacEff || '—'],
    ['Lighting power density', m.lpd != null ? `${m.lpd} W/sq ft` : '—'],
    ['Blower door', m.blowerDoor != null ? `${m.blowerDoor} ACH50` : '—'],
    ['Duct leakage', m.ductLeak != null ? `${m.ductLeak} CFM25/100 sq ft` : '—'],
    ['Energy cost savings', m.energyCostSavings != null ? `${m.energyCostSavings}%` : '—']
  ];

  return (
    <dialog className="record-dialog" ref={ref} onClose={onClose}>
      <div className="dialog-head">
        <div>
          <h2>{permit.id}</h2>
          <p className="sub">{permit.address}</p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close record">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="dialog-body">
        <p style={{ marginBottom: '1rem', display: 'flex', gap: '.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Badge status={permit.status} />
          {permit.local && <span className="chip local">Saved in this browser</span>}
        </p>

        <dl className="def-list">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        {permit.sections.length > 0 && (
          <div style={{ marginTop: '1.15rem' }}>
            <h3 style={{ fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--brand)', marginBottom: '.4rem' }}>
              Cited code sections
            </h3>
            <ul style={{ paddingLeft: '1.1rem' }}>
              {permit.sections.map(s => (
                <li key={s}><strong>{s}</strong> — {CODE_SECTIONS[s] ?? 'Outside the sample code set'}</li>
              ))}
            </ul>
          </div>
        )}

        {permit.note && (
          <div className="alert info" style={{ marginTop: '1.15rem', marginBottom: 0 }}>
            <Icon name="info" size={20} />
            <div>
              <h3>Reviewer note</h3>
              <p>{permit.note}</p>
            </div>
          </div>
        )}
      </div>

      <div className="dialog-foot">
        {permit.local && (
          <button
            type="button"
            className="btn ghost danger"
            onClick={() => onDelete(permit)}
          >
            <Icon name="trash" size={16} />
            Delete this record
          </button>
        )}
        <button type="button" className="btn secondary" onClick={onClose}>Close</button>
      </div>
    </dialog>
  );
}

export default function PermitList() {
  /* Search, filters and sort are persisted so the table looks the same when a
     demo comes back to it. */
  const [prefs, setPrefs, resetPrefs] = usePersistentState(KEYS.listPrefs, DEFAULT_PREFS);
  const [active, setActive] = useState(null);
  const permits = useAllPermits();
  const localRecords = useLocalPermits();
  const toast = useToast();

  const set = (key, value) => setPrefs(p => ({ ...p, [key]: value }));

  const filtered = useMemo(() => {
    const q = prefs.query.trim().toLowerCase();

    const rows = permits.filter(p => {
      if (prefs.status !== 'all' && p.status !== prefs.status) return false;
      if (prefs.projectType !== 'all' && p.projectType !== prefs.projectType) return false;
      if (prefs.codeCycle !== 'all' && p.codeCycle !== prefs.codeCycle) return false;
      if (prefs.source === 'local' && !p.local) return false;
      if (prefs.source === 'sample' && p.local) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.reviewer.toLowerCase().includes(q) ||
        p.sections.some(s => s.toLowerCase().includes(q))
      );
    });

    const factor = prefs.sortDir === 'asc' ? 1 : -1;

    return [...rows].sort((a, b) => {
      const av = a[prefs.sortKey];
      const bv = b[prefs.sortKey];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * factor;
      return String(av).localeCompare(String(bv)) * factor;
    });
  }, [permits, prefs]);

  const counts = useMemo(() => outcomeCounts(filtered), [filtered]);
  const rate = complianceRate(filtered);

  function toggleSort(key) {
    setPrefs(p => (
      p.sortKey === key
        ? { ...p, sortDir: p.sortDir === 'asc' ? 'desc' : 'asc' }
        : { ...p, sortKey: key, sortDir: 'asc' }
    ));
  }

  function handleExportCsv() {
    if (!filtered.length) return;
    const n = downloadCsv(stamped('energy-code-permit-records', 'csv'), EXPORT_COLUMNS, exportRows(filtered));
    toast(`${n} record${n === 1 ? '' : 's'} exported to CSV`, 'download');
  }

  function handleExportPdf() {
    if (!filtered.length) return;
    downloadPdf(stamped('energy-code-permit-records', 'pdf'), {
      title: 'Energy code permit records',
      subtitle: 'Montgomery County · Department of Permitting Services',
      meta: [
        ['Records included', String(filtered.length)],
        ['Search term', prefs.query.trim() || 'None'],
        ['Status filter', prefs.status === 'all' ? 'All statuses' : statusLabel(prefs.status)],
        ['Project type filter', prefs.projectType === 'all' ? 'All project types' : prefs.projectType],
        ['Code cycle filter', prefs.codeCycle === 'all' ? 'All cycles' : prefs.codeCycle],
        ['First-review compliance', rate == null ? '—' : `${rate}%`]
      ],
      blocks: [
        { heading: 'Records' },
        {
          table: {
            columns: ['Permit', 'Address', 'Project type', 'Cycle', 'Submitted', 'Outcome'],
            weights: [2.1, 4, 3.2, 1.5, 1.6, 1.8],
            rows: filtered.map(p => [
              p.id, p.address, p.projectType, p.codeCycle, p.submitted, statusLabel(p.status)
            ])
          }
        },
        { rule: true },
        {
          paragraph:
            'Generated from the Energy Code Data Intake and Reporting Tool demonstration build. ' +
            'All figures are representative sample data unless the record was entered locally in this browser.'
        }
      ],
      footer: 'Sample data - demonstration build'
    });
    toast(`${filtered.length} records exported to PDF`, 'download');
  }

  function handleDelete(permit) {
    if (!window.confirm(`Delete ${permit.id} from this browser? Sample records are not affected.`)) return;
    removePermit(permit.id);
    setActive(null);
    toast(`${permit.id} removed from browser storage`, 'trash');
  }

  function handleClearLocal() {
    if (!window.confirm(`Remove all ${localRecords.length} locally saved records? The built-in sample set stays.`)) return;
    clearLocalPermits();
    toast('Locally saved records cleared', 'trash');
  }

  const hasFilters =
    prefs.query || prefs.status !== 'all' || prefs.projectType !== 'all' ||
    prefs.codeCycle !== 'all' || prefs.source !== 'all';

  return (
    <div className="view">
      <div className="view-head">
        <p className="eyebrow">Permit records</p>
        <h1>Energy code review records</h1>
        <p className="lede">
          Search and filter permit intake records. Select a permit to see its full
          compliance metrics and any cited code sections. Export the current
          selection as a spreadsheet or a printable summary.
        </p>
      </div>

      <section className="card">
        <div className="toolbar">
          <div className="grow">
            <label htmlFor="q">Search</label>
            <input
              id="q"
              type="text"
              placeholder="Permit number, address, reviewer or code section…"
              value={prefs.query}
              onChange={e => set('query', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="f-status">Status</label>
            <select id="f-status" value={prefs.status} onChange={e => set('status', e.target.value)}>
              <option value="all">All statuses</option>
              {Object.entries(STATUS_META).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="f-type">Project type</label>
            <select id="f-type" value={prefs.projectType} onChange={e => set('projectType', e.target.value)}>
              <option value="all">All project types</option>
              {PROJECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="f-cycle">Code cycle</label>
            <select id="f-cycle" value={prefs.codeCycle} onChange={e => set('codeCycle', e.target.value)}>
              <option value="all">All cycles</option>
              {CODE_CYCLES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="f-source">Source</label>
            <select id="f-source" value={prefs.source} onChange={e => set('source', e.target.value)}>
              <option value="all">All records</option>
              <option value="local">Entered in this browser</option>
              <option value="sample">Built-in sample</option>
            </select>
          </div>

          {hasFilters && (
            <button type="button" className="btn ghost" onClick={resetPrefs}>
              <Icon name="refresh" size={16} />
              Reset
            </button>
          )}
        </div>

        <div className="table-actions no-print">
          {/* aria-live so filtering announces the new count to screen readers. */}
          <p className="result-count" role="status">
            Showing <strong>{filtered.length}</strong> of {permits.length} records
            {' · '}{counts.compliant} compliant, {counts.review} needing review, {counts.rejected} rejected
            {rate != null && <> · {rate}% compliant at first review</>}
          </p>

          <div className="btn-row">
            <button
              type="button"
              className="btn secondary small"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
            >
              <Icon name="download" size={16} />
              Export CSV
            </button>
            <button
              type="button"
              className="btn secondary small"
              onClick={handleExportPdf}
              disabled={filtered.length === 0}
            >
              <Icon name="doc" size={16} />
              Export PDF
            </button>
            <button type="button" className="btn secondary small" onClick={() => window.print()}>
              <Icon name="print" size={16} />
              Print
            </button>
          </div>
        </div>

        {localRecords.length > 0 && (
          <div className="local-strip no-print">
            <span>
              <Icon name="database" size={15} />
              <strong>{localRecords.length}</strong> record{localRecords.length === 1 ? '' : 's'} saved
              in this browser and merged into the list below.
            </span>
            <button type="button" className="btn ghost small danger" onClick={handleClearLocal}>
              <Icon name="trash" size={15} />
              Clear saved records
            </button>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="empty-state">
            <Icon name="search" size={40} />
            <p>No permit records match the current filters.</p>
            <button type="button" className="btn secondary" onClick={resetPrefs}>
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <caption className="visually-hidden">
                Energy code review records, sortable by column.
              </caption>
              <thead>
                <tr>
                  {COLUMNS.map(col => {
                    const isSorted = prefs.sortKey === col.key;
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        aria-sort={isSorted ? (prefs.sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                      >
                        {col.sortable ? (
                          <button type="button" className="sort-btn" onClick={() => toggleSort(col.key)}>
                            {col.label}
                            <Icon
                              name={isSorted ? (prefs.sortDir === 'asc' ? 'sort-asc' : 'sort-desc') : 'sort'}
                              size={12}
                            />
                          </button>
                        ) : (
                          <span className="th-label">{col.label}</span>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} className={p.local ? 'is-local' : undefined}>
                    <th scope="row" className="num">
                      {p.id}
                      {p.local && (
                        <span className="chip local" title="Entered in this browser">Local</span>
                      )}
                    </th>
                    <td>{p.address}</td>
                    <td>{p.projectType}</td>
                    <td>{p.codeCycle}</td>
                    <td className="num">{p.area.toLocaleString()}</td>
                    <td className="num">{p.submitted}</td>
                    <td>{p.reviewer}</td>
                    <td>
                      <Badge status={p.status} />
                      {p.sections.length > 0 && (
                        <div style={{ marginTop: '.35rem', display: 'flex', gap: '.25rem', flexWrap: 'wrap' }}>
                          {p.sections.map(s => <span className="chip" key={s}>{s}</span>)}
                        </div>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn secondary small"
                        onClick={() => setActive(p)}
                      >
                        <Icon name="eye" size={16} />
                        <span className="visually-hidden">View details for {p.id}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <RecordDialog permit={active} onClose={() => setActive(null)} onDelete={handleDelete} />
    </div>
  );
}
