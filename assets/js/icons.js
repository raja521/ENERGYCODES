/* ==========================================================================
   icons.js — inline SVG icon set (24x24 grid).
   Icons are decorative wherever a text label sits beside them, so they are
   rendered with aria-hidden="true" and focusable="false".
   ========================================================================== */

const ICON_PATHS = {
  'dashboard':    'M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z',
  'form':         'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm2 16H8v-2h8v2Zm0-4H8v-2h8v2Zm-3-5V3.5L18.5 9H13Z',
  'list':         'M3 5h18v2H3V5Zm0 6h18v2H3v-2Zm0 6h18v2H3v-2Z',
  'report':       'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM9 17H7v-5h2v5Zm4 0h-2V7h2v10Zm4 0h-2v-7h2v7Z',
  'policy':       'M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4Zm-1 15-4-4 1.41-1.41L11 13.17l4.59-4.58L17 10l-6 6Z',
  'doc':          'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm4 18H6V4h7v5h5v11ZM8 15h8v2H8v-2Zm0-4h8v2H8v-2Z',
  'check-circle': 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9Z',
  'check':        'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z',
  'alert':        'M1 21h22L12 2 1 21Zm12-3h-2v-2h2v2Zm0-4h-2v-4h2v4Z',
  'x-circle':     'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59Z',
  'close':        'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41Z',
  'download':     'M19 9h-4V3H9v6H5l7 7 7-7ZM5 18v2h14v-2H5Z',
  'print':        'M19 8H5a3 3 0 0 0-3 3v6h4v4h12v-4h4v-6a3 3 0 0 0-3-3Zm-3 11H8v-5h8v5Zm3-7a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm-1-9H6v4h12V3Z',
  'table':        'M3 3h18v18H3V3Zm2 4v3h5V7H5Zm7 0v3h7V7h-7ZM5 12v3h5v-3H5Zm7 0v3h7v-3h-7ZM5 17v2h5v-2H5Zm7 0v2h7v-2h-7Z',
  'search':       'M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5Zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14Z',
  'sort':         'M12 3 7 9h10l-5-6Zm0 18 5-6H7l5 6Z',
  'sort-asc':     'M12 5 6 13h12l-6-8Z',
  'sort-desc':    'M12 19 6 11h12l-6 8Z',
  'arrow-up':     'M12 4 4 14h5v6h6v-6h5L12 4Z',
  'arrow-down':   'M12 20 4 10h5V4h6v6h5l-8 10Z',
  'users':        'M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm-8 0A4 4 0 1 0 4 7a4 4 0 0 0 4 4Zm0 2c-2.67 0-8 1.34-8 4v3h10v-3c0-1 .33-2.06 1.1-2.93A14 14 0 0 0 8 13Zm8 0c-.35 0-.75 0-1.17.05A5 5 0 0 1 17 17v3h7v-3c0-2.66-5.33-4-8-4Z',
  'plug':         'M16 7V3h-2v4h-4V3H8v4H6v6a5 5 0 0 0 4 4.9V22h4v-4.1A5 5 0 0 0 18 13V7h-2Z',
  'clock':        'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 11h-4v-2h2V6h2v7Z',
  'info':         'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z',
  'building':     'M3 21V7l6-4v4l6-3v6h6v11H3Zm4-3h2v-2H7v2Zm0-4h2v-2H7v2Zm0-4h2V8H7v2Zm4 8h2v-2h-2v2Zm0-4h2v-2h-2v2Zm4 4h4v-2h-4v2Zm0-4h4v-2h-4v2Z',
  'leaf':         'M6.05 17.95c-2.73-2.73-2.73-7.17 0-9.9C8.4 5.7 15.35 4 20 4c0 4.65-1.7 11.6-4.05 13.95a7 7 0 0 1-9.9 0Zm.7-1.4c.6.6 8.2-5.6 10.4-9.9-4.3 2.2-11 9.3-10.4 9.9ZM4 20l2.5-2.5L5 16l-2.5 2.5L4 20Z',
  'shield':       'M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4Z',
  'lightbulb':    'M9 21h6v-1H9v1Zm3-19a7 7 0 0 0-4 12.74V17h8v-2.26A7 7 0 0 0 12 2Zm-2 20h4v1h-4v-1Z',
  'eye':          'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5Zm0 12.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10Zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  'refresh':      'M17.65 6.35A8 8 0 1 0 19.73 14h-2.08A6 6 0 1 1 12 6a5.9 5.9 0 0 1 4.22 1.78L13 11h7V4l-2.35 2.35Z',
  'chevron-right':'M9.29 6.71 10.7 5.3 17.41 12l-6.7 6.71-1.42-1.42L14.59 12 9.29 6.71Z',
  'file-plus':    'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm2 14h-3v3h-2v-3H8v-2h3v-3h2v3h3v2Z'
};

function icon(name, size = 16, extraClass = '') {
  const d = ICON_PATHS[name];
  if (!d) return '';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"` +
    (extraClass ? ` class="${extraClass}"` : '') + `><path d="${d}"/></svg>`;
}
