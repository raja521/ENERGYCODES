import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { STATUS_META } from '../../data/index.js';
import { CHART_INK, STATUS_COLORS, tooltipStyles } from './theme.js';

/* A three-part share of a whole, shown as a donut so the centre can carry the
   total. Reserved status colours only — this is never a categorical series. */
export default function OutcomeMixChart({ counts, height = 260 }) {
  const data = ['compliant', 'review', 'rejected'].map(key => ({
    key,
    name: STATUS_META[key].label,
    value: counts[key] || 0
  }));

  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="56%"
          outerRadius="82%"
          paddingAngle={total > 0 ? 1.5 : 0}
          stroke="#fff"
          strokeWidth={2}
          isAnimationActive={false}
        >
          {data.map(d => <Cell key={d.key} fill={STATUS_COLORS[d.key]} />)}
        </Pie>
        <Tooltip
          {...tooltipStyles}
          cursor={false}
          formatter={(value, name) => [
            `${value} permit${value === 1 ? '' : 's'}${total ? ` (${Math.round((value / total) * 100)}%)` : ''}`,
            name
          ]}
        />
        <Legend
          verticalAlign="bottom"
          iconType="square"
          wrapperStyle={{ fontSize: '0.875rem', color: CHART_INK.secondary, paddingTop: '.5rem' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export const outcomeColumns = ['Review outcome', 'Permits', 'Share'];

export const outcomeRowsFor = counts => {
  const total = ['compliant', 'review', 'rejected'].reduce((sum, k) => sum + (counts[k] || 0), 0);
  return ['compliant', 'review', 'rejected'].map(key => [
    STATUS_META[key].label,
    counts[key] || 0,
    total ? `${Math.round(((counts[key] || 0) / total) * 100)}%` : '—'
  ]);
};
