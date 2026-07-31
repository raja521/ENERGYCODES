import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList
} from 'recharts';
import { RATE_BY_TYPE } from '../../data/index.js';
import { CHART_INK, axisProps, tooltipStyles } from './theme.js';
import usePrefersReducedMotion from '../../lib/usePrefersReducedMotion.js';

/* Horizontal bars: the category labels are long, and a vertical layout would
   force them to rotate. */
export default function RateByTypeChart({ data = RATE_BY_TYPE, height = 260 }) {
  const animate = !usePrefersReducedMotion();

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 44, bottom: 4, left: 8 }}
      >
        <CartesianGrid stroke={CHART_INK.grid} horizontal={false} />
        <XAxis
          type="number"
          domain={[0, 100]}
          tickFormatter={v => `${v}%`}
          {...axisProps}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={210}
          {...axisProps}
        />
        <Tooltip {...tooltipStyles} formatter={v => [`${v}%`, 'Compliance rate']} />
        <Bar dataKey="rate" fill="#2a78d6" maxBarSize={26} radius={[0, 3, 3, 0]} isAnimationActive={animate}>
          <LabelList
            dataKey="rate"
            position="right"
            formatter={v => `${v}%`}
            style={{ fill: CHART_INK.secondary, fontSize: 12, fontWeight: 650 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export const rateColumns = ['Project type', 'Compliance rate'];
export const rateRowsFor = data => data.map(r => [r.name, `${r.rate}%`]);
export const rateRows = rateRowsFor(RATE_BY_TYPE);
