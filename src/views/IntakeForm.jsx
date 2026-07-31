import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Badge from '../components/Badge.jsx';
import { useToast } from '../components/Toasts.jsx';
import usePersistentState from '../lib/usePersistentState.js';
import { KEYS, STORAGE_OK } from '../lib/storage.js';
import { savePermit, useLocalPermits, isSampleId } from '../lib/permitStore.js';
import {
  PROJECT_TYPES, CODE_CYCLES, COMPLIANCE_PATHS, CODE_SECTIONS, REVIEWERS, STATUS_META
} from '../data/index.js';

const BLANK = {
  permitId: '',
  address: '',
  projectType: '',
  codeCycle: '2021 IECC',
  path: 'Prescriptive',
  area: '',
  submitted: '',
  reviewer: '',
  status: 'review',
  reviewDays: '',
  envelopeUA: '',
  hvacEff: '',
  lpd: '',
  blowerDoor: '',
  ductLeak: '',
  energyCostSavings: '',
  ductsInConditionedSpace: false,
  sections: [],
  note: ''
};

const PATH_DESC = {
  Performance: 'Whole-building energy model demonstrating cost savings against the code baseline.',
  Prescriptive: 'Component-by-component compliance with the tabulated code requirements.'
};

const SECTION_KEYS = Object.keys(CODE_SECTIONS);

/* Returns { field: message }. Empty object means the record is valid. */
function validate(values) {
  const errors = {};
  const isResidential = values.projectType.startsWith('Residential');
  const isCommercial = values.projectType.startsWith('Commercial');

  if (!/^BP-\d{4}-\d{5}$/.test(values.permitId.trim())) {
    errors.permitId = 'Enter a permit number in the format BP-2026-04188.';
  } else if (isSampleId(values.permitId.trim())) {
    errors.permitId = 'That permit number belongs to a built-in sample record. Use a different number.';
  }
  if (!values.address.trim()) {
    errors.address = 'Enter the project address.';
  }
  if (!values.projectType) {
    errors.projectType = 'Select a project type.';
  }
  if (!values.submitted) {
    errors.submitted = 'Enter the submission date.';
  }

  const area = Number(values.area);
  if (!values.area.trim() || Number.isNaN(area) || area <= 0) {
    errors.area = 'Enter the conditioned floor area as a positive number.';
  }

  if (values.reviewDays.trim() && !(Number(values.reviewDays) > 0)) {
    errors.reviewDays = 'Review time must be a positive number of days, or left blank.';
  }

  if (!values.envelopeUA.trim()) {
    errors.envelopeUA = 'Enter the envelope UA value.';
  }

  /* The performance path is the only one that produces a modelled savings
     figure, so it is required there and ignored elsewhere. */
  if (values.path === 'Performance' && !values.energyCostSavings.trim()) {
    errors.energyCostSavings = 'Performance path requires the modelled energy cost savings.';
  }

  if (isCommercial && !values.lpd.trim()) {
    errors.lpd = 'Commercial projects require the interior lighting power density.';
  }

  if (isResidential) {
    if (!values.blowerDoor.trim()) {
      errors.blowerDoor = 'Residential projects require a blower door result (ACH50).';
    } else if (Number(values.blowerDoor) > 5) {
      errors.blowerDoor = 'Blower door result exceeds 5.0 ACH50 — confirm the value before submitting.';
    }
    /* R403.3.5 exempts duct systems entirely inside conditioned space, so the
       test result is only required when the exemption is not claimed. */
    if (!values.ductsInConditionedSpace && !values.ductLeak.trim()) {
      errors.ductLeak = 'Enter the duct leakage result, or tick the conditioned-space exemption.';
    }
  }

  /* A rejected record without a cited section gives the policy screen nothing
     to work with, so the citation is required at the point of rejection. */
  if (values.status === 'rejected' && values.sections.length === 0) {
    errors.sections = 'Select at least one cited code section for a rejected record.';
  }

  return errors;
}

/* Form values → the record shape every other view reads. */
function toRecord(values) {
  const num = v => (String(v).trim() === '' ? null : Number(v));
  return {
    id: values.permitId.trim(),
    address: values.address.trim(),
    projectType: values.projectType,
    codeCycle: values.codeCycle,
    path: values.path,
    submitted: values.submitted,
    reviewer: values.reviewer.trim() || 'Unassigned',
    status: values.status,
    area: Number(values.area),
    reviewDays: num(values.reviewDays),
    sections: values.sections,
    metrics: {
      energyCostSavings: num(values.energyCostSavings),
      envelopeUA: num(values.envelopeUA),
      hvacEff: values.hvacEff.trim(),
      lpd: num(values.lpd),
      blowerDoor: num(values.blowerDoor),
      ductLeak: values.ductsInConditionedSpace ? null : num(values.ductLeak)
    },
    note: values.ductsInConditionedSpace
      ? [values.note.trim(), 'Duct leakage test not required — all ducts and air handler within conditioned space.']
          .filter(Boolean).join(' ')
      : values.note.trim(),
    savedAt: new Date().toISOString()
  };
}

function Field({ id, label, required, hint, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {required && <span className="req" aria-hidden="true">*</span>}
        {required && <span className="visually-hidden">(required)</span>}
      </label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {children}
      {error && (
        <p className="err-msg" id={`${id}-err`}>
          <Icon name="alert" size={15} />
          {error}
        </p>
      )}
    </div>
  );
}

export default function IntakeForm() {
  /* The draft is written to localStorage on every keystroke, so a reload
     mid-entry — or a demo that jumps to another screen and back — does not
     lose the record being typed. */
  const [values, setValues, clearDraft] = usePersistentState(KEYS.intakeDraft, BLANK);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(null);
  const [restored, setRestored] = useState(false);
  const summaryRef = useRef(null);
  const localRecords = useLocalPermits();
  const toast = useToast();

  /* Only announce a restored draft if one was actually on disk at mount. */
  useEffect(() => {
    const hasContent = Object.keys(BLANK).some(key => {
      const blank = BLANK[key];
      const current = values[key];
      if (Array.isArray(blank)) return current.length > 0;
      return current !== blank;
    });
    if (hasContent) setRestored(true);
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, []);

  const isResidential = values.projectType.startsWith('Residential');
  const isCommercial = values.projectType.startsWith('Commercial');

  const relevantSections = useMemo(() => {
    if (isResidential) return SECTION_KEYS.filter(k => k.startsWith('R'));
    if (isCommercial) return SECTION_KEYS.filter(k => k.startsWith('C'));
    return SECTION_KEYS;
  }, [isResidential, isCommercial]);

  const set = (name) => (e) => {
    setRestored(false);
    const value = e.target.value;
    setValues(v => {
      const next = { ...v, [name]: value };
      /* Switching between residential and commercial changes which sections
         are offered — drop any citation that no longer applies rather than
         filing it invisibly. */
      if (name === 'projectType') {
        const prefix = value.startsWith('Residential') ? 'R' : value.startsWith('Commercial') ? 'C' : null;
        if (prefix) next.sections = v.sections.filter(s => s.startsWith(prefix));
      }
      return next;
    });
  };

  const setChecked = (name) => (e) => {
    setRestored(false);
    setValues(v => ({ ...v, [name]: e.target.checked }));
  };

  function toggleSection(section) {
    setRestored(false);
    setValues(v => ({
      ...v,
      sections: v.sections.includes(section)
        ? v.sections.filter(s => s !== section)
        : [...v.sections, section].sort()
    }));
  }

  /* Wires a control to its hint and error text, and flags it to AT.
     `hasHint` mirrors whether the matching <Field> renders hint text. */
  const bind = (name, hasHint = false) => ({
    id: name,
    value: values[name],
    onChange: set(name),
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': [
      errors[name] ? `${name}-err` : null,
      hasHint ? `${name}-hint` : null
    ].filter(Boolean).join(' ') || undefined
  });

  function handleSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      setSaved(null);
      /* Move focus to the summary so screen reader and keyboard users land on
         the list of problems rather than staying at the submit button. */
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    const record = toRecord(values);
    const outcome = savePermit(record);
    setSaved({ id: record.id, outcome });
    setRestored(false);
    clearDraft();
    toast(
      outcome === 'replaced'
        ? `${record.id} updated in browser storage`
        : `${record.id} saved to browser storage`,
      'save'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleReset() {
    clearDraft();
    setErrors({});
    setSaved(null);
    setRestored(false);
  }

  const errorList = Object.entries(errors);

  return (
    <div className="view">
      <div className="view-head">
        <p className="eyebrow">Data intake</p>
        <h1>Record an energy code review</h1>
        <p className="lede">
          Capture the compliance data collected at plan review. Required fields adapt
          to the project type and compliance path selected. Saved records appear
          immediately on the dashboard, in the records table and in reports.
        </p>
      </div>

      {saved && (
        <div className="alert success" role="status">
          <Icon name="check-circle" size={20} />
          <div>
            <h3>Record {saved.outcome === 'replaced' ? 'updated' : 'saved'}</h3>
            <p>
              Permit <strong>{saved.id}</strong> is now in the intake queue and counts
              toward every figure in this demo. It is stored in this browser only —
              nothing was written to Infor, ProjectDox or any live system.
            </p>
            <p>
              <Link to="/permits">Open it in the records table</Link>
            </p>
          </div>
        </div>
      )}

      {restored && !saved && (
        <div className="alert info" role="status">
          <Icon name="info" size={20} />
          <div>
            <h3>Draft restored</h3>
            <p>
              An unsaved entry was recovered from this browser. Continue where you
              left off, or choose <strong>Clear form</strong> to start fresh.
            </p>
          </div>
        </div>
      )}

      {!STORAGE_OK && (
        <div className="alert warn" role="status">
          <Icon name="alert" size={20} />
          <div>
            <h3>Browser storage unavailable</h3>
            <p>
              This browser is blocking local storage, likely because of a private
              window. The form still works, but drafts and saved records will not
              survive a reload.
            </p>
          </div>
        </div>
      )}

      {errorList.length > 0 && (
        <div
          className="alert error"
          role="alert"
          tabIndex={-1}
          ref={summaryRef}
        >
          <Icon name="alert" size={20} />
          <div>
            <h3>{errorList.length} {errorList.length === 1 ? 'field needs' : 'fields need'} attention</h3>
            <ul>
              {errorList.map(([field, message]) => (
                <li key={field}><a href={`#${field}`}>{message}</a></li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <form className="card" onSubmit={handleSubmit} noValidate>
        <div className="card-head">
          <div>
            <h2>Permit details</h2>
            <p className="sub">Fields marked <span className="req">*</span> are required</p>
          </div>
          {localRecords.length > 0 && (
            <span className="chip">
              {localRecords.length} record{localRecords.length === 1 ? '' : 's'} saved in this browser
            </span>
          )}
        </div>

        <div className="card-body">
          <div className="form-grid">
            <Field id="permitId" label="Permit number" required hint="Format: BP-YYYY-NNNNN" error={errors.permitId}>
              <input type="text" placeholder="BP-2026-04188" {...bind('permitId', true)} />
            </Field>

            <Field id="submitted" label="Date submitted" required error={errors.submitted}>
              <input type="date" {...bind('submitted')} />
            </Field>

            <div className="full">
              <Field id="address" label="Project address" required error={errors.address}>
                <input type="text" placeholder="8720 Georgia Ave, Silver Spring" {...bind('address')} />
              </Field>
            </div>

            <Field id="projectType" label="Project type" required error={errors.projectType}>
              <select {...bind('projectType')}>
                <option value="">Select a project type…</option>
                {PROJECT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>

            <Field id="codeCycle" label="Code cycle" required error={errors.codeCycle}>
              <select {...bind('codeCycle')}>
                {CODE_CYCLES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>

            <Field id="area" label="Conditioned floor area (sq ft)" required error={errors.area}>
              <input type="number" min="1" placeholder="84500" {...bind('area')} />
            </Field>

            <Field id="reviewer" label="Assigned reviewer" error={errors.reviewer}>
              <input type="text" list="reviewer-options" placeholder="A. Whitfield" {...bind('reviewer')} />
              <datalist id="reviewer-options">
                {REVIEWERS.map(r => <option key={r} value={r} />)}
              </datalist>
            </Field>

            <Field id="status" label="First-review outcome" required error={errors.status}>
              <select {...bind('status')}>
                {Object.entries(STATUS_META).map(([key, meta]) => (
                  <option key={key} value={key}>{meta.label}</option>
                ))}
              </select>
            </Field>

            <Field
              id="reviewDays"
              label="Review time (business days)"
              hint="Optional. Feeds the average review time on the dashboard."
              error={errors.reviewDays}
            >
              <input type="number" step="0.5" min="0" placeholder="4.2" {...bind('reviewDays', true)} />
            </Field>
          </div>

          <fieldset>
            <legend>Compliance path <span className="req" aria-hidden="true">*</span></legend>
            <div className="radio-row">
              {COMPLIANCE_PATHS.map(p => (
                <label className="radio-card" key={p}>
                  <input
                    type="radio"
                    name="path"
                    value={p}
                    checked={values.path === p}
                    onChange={set('path')}
                  />
                  <span>
                    <span className="rc-title">{p}</span>
                    <span className="rc-desc">{PATH_DESC[p]}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Compliance metrics</legend>

            <div className="form-grid">
              <Field id="envelopeUA" label="Envelope UA (Btu/h·°F·sq ft)" required error={errors.envelopeUA}>
                <input type="number" step="0.001" placeholder="0.052" {...bind('envelopeUA')} />
              </Field>

              <Field id="hvacEff" label="HVAC system & efficiency" error={errors.hvacEff}>
                <input type="text" placeholder="VRF, 12.4 IEER" {...bind('hvacEff')} />
              </Field>

              {values.path === 'Performance' && (
                <Field
                  id="energyCostSavings"
                  label="Energy cost savings vs. baseline (%)"
                  required
                  hint="From the whole-building energy model."
                  error={errors.energyCostSavings}
                >
                  <input type="number" step="0.1" placeholder="6.5" {...bind('energyCostSavings', true)} />
                </Field>
              )}

              {isCommercial && (
                <Field
                  id="lpd"
                  label="Interior lighting power density (W/sq ft)"
                  required
                  error={errors.lpd}
                >
                  <input type="number" step="0.01" placeholder="0.61" {...bind('lpd')} />
                </Field>
              )}

              {isResidential && (
                <>
                  <Field
                    id="blowerDoor"
                    label="Blower door result (ACH50)"
                    required
                    hint="Threshold is 3.0 ACH50 for the 2021 IECC."
                    error={errors.blowerDoor}
                  >
                    <input type="number" step="0.1" placeholder="2.6" {...bind('blowerDoor', true)} />
                  </Field>

                  <Field
                    id="ductLeak"
                    label="Duct leakage (CFM25 / 100 sq ft)"
                    required={!values.ductsInConditionedSpace}
                    hint="Post-construction test."
                    error={errors.ductLeak}
                  >
                    <input
                      type="number"
                      step="0.1"
                      placeholder="3.1"
                      disabled={values.ductsInConditionedSpace}
                      {...bind('ductLeak', true)}
                    />
                  </Field>
                </>
              )}
            </div>

            {isResidential && (
              <label className="check-row">
                <input
                  type="checkbox"
                  id="ductsInConditionedSpace"
                  checked={values.ductsInConditionedSpace}
                  onChange={setChecked('ductsInConditionedSpace')}
                />
                <span>
                  <span className="rc-title">All ducts and the air handler are inside conditioned space</span>
                  <span className="rc-desc">
                    Records the R403.3.5 exemption instead of a test result — the intake
                    question recommended on the policy screen.
                  </span>
                </span>
              </label>
            )}

            {!values.projectType && (
              <p className="hint">
                Select a project type to reveal the metrics required for that category.
              </p>
            )}
          </fieldset>

          <fieldset>
            <legend>
              Cited code sections{' '}
              {values.status === 'rejected' && <span className="req" aria-hidden="true">*</span>}
            </legend>
            <p className="hint" id="sections-hint">
              Tick each section cited at review. These drive the most-cited section
              ranking on the reporting and policy screens.
            </p>
            <div
              className="check-grid"
              role="group"
              aria-describedby="sections-hint"
              aria-invalid={errors.sections ? 'true' : undefined}
            >
              {relevantSections.map(section => (
                <label className="check-row compact" key={section}>
                  <input
                    type="checkbox"
                    checked={values.sections.includes(section)}
                    onChange={() => toggleSection(section)}
                  />
                  <span>
                    <span className="rc-title">{section}</span>
                    <span className="rc-desc">{CODE_SECTIONS[section]}</span>
                  </span>
                </label>
              ))}
            </div>
            {errors.sections && (
              <p className="err-msg" id="sections-err">
                <Icon name="alert" size={15} />
                {errors.sections}
              </p>
            )}
          </fieldset>

          <Field id="note" label="Reviewer notes" error={errors.note}>
            <textarea placeholder="Observations, cited sections, or correction items…" {...bind('note')} />
          </Field>

          <div className="preview-strip">
            <span className="k">Will be filed as</span>
            <span className="v">
              <strong>{values.permitId.trim() || 'BP-…'}</strong>
              <Badge status={values.status} />
              {values.sections.map(s => <span className="chip" key={s}>{s}</span>)}
            </span>
          </div>
        </div>

        <div className="dialog-foot">
          <button type="button" className="btn ghost" onClick={handleReset}>Clear form</button>
          <button type="submit" className="btn">
            <Icon name="file-plus" size={16} />
            Save record
          </button>
        </div>
      </form>

      <p className="hint" style={{ marginTop: '1rem', textAlign: 'center' }}>
        Entries are stored in this browser using localStorage. Clearing your browser
        data removes them.
      </p>
    </div>
  );
}
