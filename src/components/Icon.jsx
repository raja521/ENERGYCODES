import { ICON_PATHS } from './iconPaths.js';

/* Icons sit beside text labels throughout the app, so they are decorative:
   aria-hidden + focusable="false" keeps them out of the accessibility tree. */
export default function Icon({ name, size = 16, className }) {
  const d = ICON_PATHS[name];
  if (!d) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}
