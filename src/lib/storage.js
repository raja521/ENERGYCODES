/* ==========================================================================
   Browser-local persistence.

   The demo has no backend, so every form the user fills in is written to
   localStorage under a single namespace. That gives the client demo real
   continuity — records, drafts, filters and report settings survive a
   reload — without pretending a live system is attached.

   Everything here degrades quietly: private-browsing modes and storage
   quotas throw on write, and the app must keep working when they do.
   ========================================================================== */

const NS = 'mcdps.energycode.v1';

export const KEYS = {
  permits:       `${NS}.permits`,        /* records saved from the intake form */
  intakeDraft:   `${NS}.intake-draft`,   /* in-progress intake form           */
  listPrefs:     `${NS}.list-prefs`,     /* permit table search / sort / filter*/
  reportPrefs:   `${NS}.report-prefs`,   /* report builder settings            */
  reportPresets: `${NS}.report-presets`, /* named, saved report definitions    */
  policy:        `${NS}.policy`,         /* amendment tracker notes & status   */
  guidance:      `${NS}.guidance`        /* guidance topic + feedback form     */
};

/* Feature-detect once. Safari in private mode exposes localStorage but throws
   on setItem, so a write probe is the only reliable check. */
export const STORAGE_OK = (() => {
  try {
    const probe = `${NS}.__probe`;
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
})();

export function readJSON(key, fallback) {
  if (!STORAGE_OK) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch {
    /* Corrupt or hand-edited value — drop it rather than crashing the view. */
    try { window.localStorage.removeItem(key); } catch { /* ignore */ }
    return fallback;
  }
}

export function writeJSON(key, value) {
  if (!STORAGE_OK) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key) {
  if (!STORAGE_OK) return;
  try { window.localStorage.removeItem(key); } catch { /* ignore */ }
}

/* Clears only this app's keys — never the whole origin. */
export function clearAll() {
  Object.values(KEYS).forEach(removeKey);
}

/* Approximate footprint, shown on the storage panel so a demo audience can
   see that the data really is local. */
export function storageSummary() {
  if (!STORAGE_OK) return { keys: 0, bytes: 0 };
  let keys = 0;
  let bytes = 0;
  Object.values(KEYS).forEach(k => {
    try {
      const raw = window.localStorage.getItem(k);
      if (raw != null) { keys += 1; bytes += raw.length + k.length; }
    } catch { /* ignore */ }
  });
  return { keys, bytes };
}

export function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(1)} KB`;
}
