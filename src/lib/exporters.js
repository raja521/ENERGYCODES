/* File exports — CSV for data, PDF for report summaries.
   Everything is generated in the browser; nothing leaves the machine. */

import { buildPdf } from './pdf.js';

function escapeCell(value) {
  const s = value == null ? '' : String(value);
  /* A leading =, +, - or @ is interpreted as a formula by Excel and Sheets.
     Prefixing a single quote neutralises it without changing the visible text. */
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(columns, rows) {
  const lines = [columns.map(escapeCell).join(',')];
  rows.forEach(row => lines.push(row.map(escapeCell).join(',')));
  return lines.join('\r\n');
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  /* Revoke on the next tick — Safari cancels the download if the object URL
     disappears synchronously. */
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv(filename, columns, rows) {
  /* UTF-8 BOM so Excel opens accented characters correctly. */
  const blob = new Blob(['﻿', toCsv(columns, rows)], {
    type: 'text/csv;charset=utf-8;'
  });
  downloadBlob(blob, filename);
  return rows.length;
}

export function downloadPdf(filename, doc) {
  downloadBlob(new Blob([buildPdf(doc)], { type: 'application/pdf' }), filename);
}

/* Stamps a filename with the current date: energy-code-report-2026-07-31.csv */
export function stamped(base, ext) {
  const d = new Date();
  const iso = [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0')
  ].join('-');
  return `${base}-${iso}.${ext}`;
}
