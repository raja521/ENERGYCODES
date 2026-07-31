import { useSyncExternalStore } from 'react';
import { SAMPLE_PERMITS } from '../data/index.js';
import { KEYS, readJSON, writeJSON, removeKey } from './storage.js';

/* ==========================================================================
   Permit record store.

   Records saved from the intake form live in localStorage and are merged
   with the built-in sample set. Every view reads through this store, so a
   record entered on the intake screen shows up immediately on the dashboard,
   in the records table and in the report builder.

   useSyncExternalStore keeps the merged array referentially stable between
   mutations, which matters because the views feed it straight into useMemo.
   ========================================================================== */

const EMPTY_METRICS = {
  energyCostSavings: null, envelopeUA: null, hvacEff: '',
  lpd: null, blowerDoor: null, ductLeak: null
};

/* Guards against hand-edited or older stored records reaching the views. */
function normalize(record) {
  if (!record || typeof record !== 'object' || !record.id) return null;
  return {
    id: String(record.id),
    address: String(record.address ?? ''),
    projectType: String(record.projectType ?? ''),
    codeCycle: String(record.codeCycle ?? ''),
    path: String(record.path ?? 'Prescriptive'),
    submitted: String(record.submitted ?? ''),
    reviewer: String(record.reviewer ?? 'Unassigned'),
    status: ['compliant', 'review', 'rejected'].includes(record.status) ? record.status : 'review',
    area: Number.isFinite(Number(record.area)) ? Number(record.area) : 0,
    reviewDays: Number.isFinite(Number(record.reviewDays)) ? Number(record.reviewDays) : null,
    sections: Array.isArray(record.sections) ? record.sections.map(String) : [],
    metrics: { ...EMPTY_METRICS, ...(record.metrics || {}) },
    note: String(record.note ?? ''),
    savedAt: record.savedAt || null,
    local: true
  };
}

function load() {
  const raw = readJSON(KEYS.permits, []);
  return Array.isArray(raw) ? raw.map(normalize).filter(Boolean) : [];
}

let localRecords = load();
let merged = [...localRecords, ...SAMPLE_PERMITS];

const listeners = new Set();

function notify() {
  merged = [...localRecords, ...SAMPLE_PERMITS];
  listeners.forEach(fn => fn());
}

function commit(next) {
  localRecords = next;
  writeJSON(KEYS.permits, localRecords);
  notify();
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/* Keep a second tab in step — the demo is sometimes shown on two screens. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key !== KEYS.permits) return;
    localRecords = load();
    notify();
  });
}

const getAll = () => merged;
const getLocal = () => localRecords;

export function useAllPermits() {
  return useSyncExternalStore(subscribe, getAll, getAll);
}

export function useLocalPermits() {
  return useSyncExternalStore(subscribe, getLocal, getLocal);
}

/* Saving an existing permit number replaces the earlier local record rather
   than creating a duplicate row. Returns 'added' | 'replaced'. */
export function savePermit(record) {
  const clean = normalize(record);
  if (!clean) return null;
  const at = localRecords.findIndex(r => r.id === clean.id);
  if (at === -1) {
    commit([clean, ...localRecords]);
    return 'added';
  }
  const next = [...localRecords];
  next[at] = clean;
  commit(next);
  return 'replaced';
}

export function removePermit(id) {
  commit(localRecords.filter(r => r.id !== id));
}

export function clearLocalPermits() {
  localRecords = [];
  removeKey(KEYS.permits);
  notify();
}

/* True when the permit number is already taken by the sample set — the intake
   form warns instead of silently shadowing a built-in record. */
export function isSampleId(id) {
  return SAMPLE_PERMITS.some(p => p.id === id);
}
