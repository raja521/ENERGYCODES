/* Derived measures.

   The report builder recomputes everything from the permit records currently
   in scope, so a saved intake record changes the numbers the same way a
   sample record does. Kept separate from the views because the same figures
   feed the screen, the CSV and the PDF. */

import { CODE_SECTIONS, PROJECT_TYPES, STATUS_META } from '../data/index.js';
import { monthLong } from '../components/charts/theme.js';

export function filterPermits(permits, { from, to, codeCycle, projectType, status } = {}) {
  return permits.filter(p => {
    if (from && p.submitted < from) return false;
    if (to && p.submitted > to) return false;
    if (codeCycle && codeCycle !== 'all' && p.codeCycle !== codeCycle) return false;
    if (projectType && projectType !== 'all' && p.projectType !== projectType) return false;
    if (status && status !== 'all' && p.status !== status) return false;
    return true;
  });
}

export function outcomeCounts(permits) {
  const counts = { compliant: 0, review: 0, rejected: 0 };
  permits.forEach(p => { if (counts[p.status] != null) counts[p.status] += 1; });
  return counts;
}

/* Share of records that cleared review on the first pass. Null rather than 0
   for an empty set, so the views can show an em dash instead of "0%". */
export function complianceRate(permits) {
  if (!permits.length) return null;
  const compliant = permits.filter(p => p.status === 'compliant').length;
  return Math.round((compliant / permits.length) * 1000) / 10;
}

export function avgReviewDays(permits) {
  const values = permits.map(p => p.reviewDays).filter(v => typeof v === 'number' && v > 0);
  if (!values.length) return null;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.round(mean * 10) / 10;
}

export function totalArea(permits) {
  return permits.reduce((sum, p) => sum + (Number(p.area) || 0), 0);
}

/* One row per month present in the set, ascending — the shape VolumeChart wants. */
export function volumeByMonth(permits) {
  const byMonth = new Map();
  permits.forEach(p => {
    const month = String(p.submitted).slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) return;
    if (!byMonth.has(month)) byMonth.set(month, { month, compliant: 0, review: 0, rejected: 0 });
    const row = byMonth.get(month);
    if (row[p.status] != null) row[p.status] += 1;
  });
  return [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month));
}

/* Compliance rate per project type. Types with no records in scope are
   dropped rather than plotted as a zero, which would read as "0% compliant". */
export function rateByProjectType(permits) {
  return PROJECT_TYPES.map(type => {
    const subset = permits.filter(p => p.projectType === type);
    return { name: type, rate: complianceRate(subset) ?? 0, count: subset.length };
  }).filter(row => row.count > 0);
}

/* Most-cited sections within the current scope, descending. */
export function sectionCounts(permits) {
  const counts = new Map();
  permits.forEach(p => (p.sections || []).forEach(section => {
    counts.set(section, (counts.get(section) || 0) + 1);
  }));
  return [...counts.entries()]
    .map(([section, count]) => ({
      section,
      count,
      title: CODE_SECTIONS[section] || 'Section outside the sample code set'
    }))
    .sort((a, b) => b.count - a.count || a.section.localeCompare(b.section));
}

export function reviewerLoad(permits) {
  const counts = new Map();
  permits.forEach(p => {
    const name = p.reviewer || 'Unassigned';
    if (!counts.has(name)) counts.set(name, { reviewer: name, total: 0, compliant: 0 });
    const row = counts.get(name);
    row.total += 1;
    if (p.status === 'compliant') row.compliant += 1;
  });
  return [...counts.values()].sort((a, b) => b.total - a.total);
}

export const statusLabel = status => STATUS_META[status]?.label ?? status;

/* "August 2025 – July 2026", or a single month, from a list of month keys. */
export function describeMonths(months) {
  if (!months.length) return 'No months in range';
  if (months.length === 1) return monthLong(months[0]);
  return `${monthLong(months[0])} – ${monthLong(months[months.length - 1])}`;
}

export const formatPercent = v => (v == null ? '—' : `${v}%`);
export const formatDays = v => (v == null ? '—' : `${v} days`);
