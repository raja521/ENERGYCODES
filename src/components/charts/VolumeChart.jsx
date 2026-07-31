import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { VOLUME_BY_MONTH, STATUS_META } from '../../data/index.js';
import { CHART_INK, STATUS_COLORS, axisProps, tooltipStyles, monthShort, monthLong } from './theme.js';
import usePrefersReducedMotion from '../../lib/usePrefersReducedMotion.js';

const SERIES = ['compliant', 'review', 'rejected'];

/* `data` defaults to the department-wide sample series. The report builder
   passes a range-filtered series computed from the permit records instead. */
export default function VolumeChart({ data = VOLUME_BY_MONTH, height = 320 }) {
  const animate = !usePrefersReducedMotion();

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: -8 }}>
        <CartesianGrid stroke={CHART_INK.grid} vertical={false} />
        <XAxis dataKey="month" tickFormatter={monthShort} {...axisProps} />
        <YAxis {...axisProps} />
        <Tooltip {...tooltipStyles} labelFormatter={monthLong} />
        <Legend
          verticalAlign="top"
          align="left"
          iconType="square"
          wrapperStyle={{ fontSize: '0.875rem', color: CHART_INK.secondary, paddingBottom: '.85rem' }}
        />
        {SERIES.map(key => (
          <Bar
            key={key}
            dataKey={key}
            /* One stack id across all three series — the bar height is the
               month's total permit volume, split by review outcome. */
            stackId="outcome"
            name={STATUS_META[key].label}
            fill={STATUS_COLORS[key]}
            maxBarSize={38}
            isAnimationActive={animate}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export const volumeColumns = ['Month', 'Compliant', 'Needs review', 'Rejected', 'Total'];

export const volumeRowsFor = data => data.map(m => [
  monthLong(m.month),
  m.compliant,
  m.review,
  m.rejected,
  m.compliant + m.review + m.rejected
]);

export const volumeRows = volumeRowsFor(VOLUME_BY_MONTH);
