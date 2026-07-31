import Icon from './Icon.jsx';

/* `delta` is a number (rendered with an arrow, coloured by direction) or a
   plain string (rendered as neutral supporting text). */
export default function StatTile({ icon, label, value, delta, deltaSuffix = '', foot, hero, children }) {
  const numericDelta = typeof delta === 'number';
  return (
    <div className={hero ? 'stat hero' : 'stat'}>
      <span className="label">
        {icon && <Icon name={icon} size={16} />}
        {label}
      </span>
      <span className="value">{value}</span>

      {numericDelta && (
        <span className={`delta ${delta >= 0 ? 'up' : 'down'}`}>
          <Icon name={delta >= 0 ? 'arrow-up' : 'arrow-down'} size={13} />
          {Math.abs(delta)}{deltaSuffix}
        </span>
      )}
      {!numericDelta && delta && <span className="foot">{delta}</span>}

      {children}
      {foot && <span className="foot">{foot}</span>}
    </div>
  );
}
