import Icon from './Icon.jsx';
import { STATUS_META } from '../data/index.js';

export default function Badge({ status }) {
  const meta = STATUS_META[status];
  if (!meta) return null;
  return (
    <span className={`badge ${meta.cls}`}>
      <Icon name={meta.icon} size={14} />
      {meta.label}
    </span>
  );
}
