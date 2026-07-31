import { useSyncExternalStore } from 'react';

/* The stylesheet already collapses CSS transitions under
   prefers-reduced-motion, but Recharts animates in JavaScript and ignores the
   media query entirely. Charts read this hook and skip their entry animation
   when the user has asked for reduced motion. */

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(callback) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia(QUERY);
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getSnapshot() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(QUERY).matches;
}

export default function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
