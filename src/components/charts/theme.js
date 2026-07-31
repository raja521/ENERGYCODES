/* Chart ink + helpers carried over from the original assets/js/charts.js so the
   Recharts output matches the rest of the design system. */

export const CHART_INK = {
  primary: '#14181d',
  secondary: '#45505c',
  muted: '#626d7a',
  grid: '#e7ecf2',
  axis: '#b9c4d0',
  surface: '#ffffff'
};

/* Status colours are reserved and never reused as categorical series. */
export const STATUS_COLORS = {
  compliant: '#0ca30c',
  review: '#fab219',
  rejected: '#d03b3b'
};

const MONTH_LABELS = {
  '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr', '05': 'May', '06': 'Jun',
  '07': 'Jul', '08': 'Aug', '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec'
};

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

/* Short axis label — the year is appended only in January so the axis stays
   uncluttered while still marking where the year turns over. */
export function monthShort(iso) {
  const [y, m] = iso.split('-');
  return MONTH_LABELS[m] + (m === '01' ? ' ’' + y.slice(2) : '');
}

export function monthLong(iso) {
  const [y, m] = iso.split('-');
  return MONTH_NAMES[parseInt(m, 10) - 1] + ' ' + y;
}

export const axisProps = {
  tick: { fill: CHART_INK.muted, fontSize: 12 },
  stroke: CHART_INK.axis,
  tickLine: false
};

export const tooltipStyles = {
  contentStyle: {
    background: CHART_INK.primary,
    border: 0,
    borderRadius: 6,
    color: '#fff',
    fontSize: '0.8125rem',
    boxShadow: '0 8px 24px rgba(20, 24, 29, .14)'
  },
  labelStyle: { color: '#fff', fontWeight: 700, marginBottom: '.3rem' },
  itemStyle: { color: '#fff' },
  cursor: { fill: 'rgba(28, 92, 171, .07)' }
};
