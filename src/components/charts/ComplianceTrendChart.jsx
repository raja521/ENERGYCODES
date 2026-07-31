import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { TREND_MONTHS, TREND_SERIES } from '../../data/index.js';
import { CHART_INK, axisProps, tooltipStyles, monthShort, monthLong } from './theme.js';
import usePrefersReducedMotion from '../../lib/usePrefersReducedMotion.js';

/* Recharts wants one object per x-position, so the per-series value arrays are
   pivoted into rows keyed by series. */
const data = TREND_MONTHS.map((month, i) => {
  const row = { month };
  TREND_SERIES.forEach(s => { row[s.key] = s.values[i]; });
  return row;
});

export default function ComplianceTrendChart() {
  const animate = !usePrefersReducedMotion();

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: -8 }}>
        <CartesianGrid stroke={CHART_INK.grid} vertical={false} />
        <XAxis dataKey="month" tickFormatter={monthShort} {...axisProps} />
        <YAxis
          domain={[50, 100]}
          tickFormatter={v => `${v}%`}
          {...axisProps}
        />
        <Tooltip
          {...tooltipStyles}
          labelFormatter={monthLong}
          formatter={(value, name) => [`${value}%`, name]}
        />
        <Legend
          verticalAlign="top"
          align="left"
          iconType="plainline"
          wrapperStyle={{ fontSize: '0.875rem', color: CHART_INK.secondary, paddingBottom: '.85rem' }}
        />
        {TREND_SERIES.map(s => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.hex}
            strokeWidth={2.5}
            dot={{ r: 3, strokeWidth: 0, fill: s.hex }}
            activeDot={{ r: 5 }}
            isAnimationActive={animate}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

/* Table twin data, shared with ChartCard. */
export const trendColumns = ['Month', ...TREND_SERIES.map(s => s.name)];
export const trendRows = TREND_MONTHS.map((month, i) => [
  monthLong(month),
  ...TREND_SERIES.map(s => `${s.values[i]}%`)
]);
