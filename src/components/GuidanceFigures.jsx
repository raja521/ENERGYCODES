/* Plain diagrams for the public guidance one-pagers.

   Each is an accessible image: role="img" with a <title> the screen reader
   announces and a <desc> that carries the same information the sighted reader
   gets from the drawing. Colours come from the app's own tokens so the figure
   sits inside the document rather than on top of it. */

const INK = 'var(--ink-2)';
const LINE = 'var(--line-strong)';
const BRAND = 'var(--brand)';
const ACCENT = 'var(--series-2)';

function BlowerDoor() {
  return (
    <svg viewBox="0 0 460 220" width="460" height="220" role="img" aria-labelledby="fig-bd-t fig-bd-d">
      <title id="fig-bd-t">How a blower door test works</title>
      <desc id="fig-bd-d">
        A cross-section of a house. A fan is mounted in the front doorway and pushes
        air out of the building. Arrows show outside air being pulled in through gaps
        at the attic hatch, a window frame, an electrical outlet and the rim joist.
        A gauge beside the door reads the leakage in air changes per hour.
      </desc>

      {/* house shell */}
      <path d="M40 100 L150 32 L260 100 L260 190 L40 190 Z" fill="var(--surface)" stroke={LINE} strokeWidth="2.5" />
      <path d="M40 100 L150 32 L260 100" fill="none" stroke={INK} strokeWidth="2.5" />
      <line x1="40" y1="118" x2="260" y2="118" stroke={LINE} strokeWidth="2" />

      {/* door + fan */}
      <rect x="252" y="128" width="34" height="62" fill="var(--brand-tint)" stroke={BRAND} strokeWidth="2.5" />
      <circle cx="269" cy="159" r="12" fill="none" stroke={BRAND} strokeWidth="2.5" />
      <path d="M269 149 A10 10 0 0 1 279 159 M269 169 A10 10 0 0 1 259 159" fill="none" stroke={BRAND} strokeWidth="2.5" />
      <text x="269" y="205" textAnchor="middle" fontSize="12" fill={BRAND} fontWeight="650">Fan in doorway</text>

      {/* leak arrows */}
      {[
        { x: 150, y: 60, label: 'Attic hatch' },
        { x: 70, y: 140, label: 'Rim joist' },
        { x: 120, y: 150, label: 'Outlet' },
        { x: 205, y: 140, label: 'Window frame' }
      ].map(p => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r="4.5" fill={ACCENT} />
          <path
            d={`M${p.x - 30} ${p.y} L${p.x - 8} ${p.y}`}
            stroke={ACCENT} strokeWidth="2.5" markerEnd="url(#arrow)"
          />
        </g>
      ))}

      {/* gauge */}
      <rect x="310" y="86" width="120" height="66" rx="8" fill="var(--surface-sunk)" stroke={LINE} strokeWidth="2" />
      <text x="370" y="112" textAnchor="middle" fontSize="12" fill={INK}>Result</text>
      <text x="370" y="136" textAnchor="middle" fontSize="19" fontWeight="700" fill={BRAND}>2.6 ACH50</text>
      <text x="370" y="170" textAnchor="middle" fontSize="11.5" fill={INK}>Limit: 3.0 or lower</text>

      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill={ACCENT} />
        </marker>
      </defs>
    </svg>
  );
}

function Lighting() {
  return (
    <svg viewBox="0 0 460 200" width="460" height="200" role="img" aria-labelledby="fig-lt-t fig-lt-d">
      <title id="fig-lt-t">What a lighting control narrative shows</title>
      <desc id="fig-lt-d">
        Three rooms side by side — a private office, a conference room and a storage
        closet. Each is labelled with the automatic control required for it: an
        occupancy sensor for the office, an occupancy sensor with manual dimming for
        the conference room, and a vacancy sensor for the closet. Each label also
        names the drawing sheet where the device is shown.
      </desc>

      {[
        { x: 20, name: 'Private office', control: 'Occupancy sensor', sheet: 'Sheet E-201' },
        { x: 170, name: 'Conference room', control: 'Occupancy + dimming', sheet: 'Sheet E-201' },
        { x: 320, name: 'Storage closet', control: 'Vacancy sensor', sheet: 'Sheet E-202' }
      ].map(room => (
        <g key={room.name}>
          <rect x={room.x} y="20" width="120" height="96" rx="6" fill="var(--surface)" stroke={LINE} strokeWidth="2.5" />
          <circle cx={room.x + 60} cy="52" r="13" fill="var(--brand-tint)" stroke={BRAND} strokeWidth="2.5" />
          <path d={`M${room.x + 53} 52 a7 7 0 0 1 14 0`} fill="none" stroke={BRAND} strokeWidth="2.5" />
          <text x={room.x + 60} y="86" textAnchor="middle" fontSize="12" fontWeight="650" fill={INK}>{room.name}</text>
          <text x={room.x + 60} y="103" textAnchor="middle" fontSize="11" fill={BRAND}>{room.control}</text>
          <text x={room.x + 60} y="140" textAnchor="middle" fontSize="11" fill={INK}>{room.sheet}</text>
          <line x1={room.x + 20} y1="124" x2={room.x + 100} y2="124" stroke={LINE} strokeWidth="1.5" />
        </g>
      ))}

      <text x="230" y="176" textAnchor="middle" fontSize="12" fill={INK}>
        One line per space type — control, what it switches, and the sheet it is on.
      </text>
    </svg>
  );
}

function Duct() {
  return (
    <svg viewBox="0 0 460 210" width="460" height="210" role="img" aria-labelledby="fig-dt-t fig-dt-d">
      <title id="fig-dt-t">When duct leakage testing is required</title>
      <desc id="fig-dt-d">
        Two house cross-sections compared. On the left, ducts run through an
        unconditioned attic, so a post-construction duct leakage test is required. On
        the right, all ducts and the air handler sit inside the heated and cooled
        space, so the test is not required and the exemption is recorded instead.
      </desc>

      {[
        { x: 10, label: 'Ducts in the attic', outcome: 'Test required', ductY: 62, fill: 'var(--crit-bg)', ink: 'var(--crit-ink)' },
        { x: 240, label: 'Ducts inside the heated space', outcome: 'Exempt — record it', ductY: 128, fill: 'var(--good-bg)', ink: 'var(--good-ink)' }
      ].map(house => (
        <g key={house.label}>
          <path
            d={`M${house.x + 20} 84 L${house.x + 105} 30 L${house.x + 190} 84 L${house.x + 190} 158 L${house.x + 20} 158 Z`}
            fill="var(--surface)" stroke={LINE} strokeWidth="2.5"
          />
          <line x1={house.x + 20} y1="96" x2={house.x + 190} y2="96" stroke={LINE} strokeWidth="2" strokeDasharray="5 4" />
          <text x={house.x + 105} y="76" textAnchor="middle" fontSize="10.5" fill={INK}>attic</text>

          <rect x={house.x + 48} y={house.ductY} width="116" height="13" rx="3" fill={BRAND} opacity="0.85" />
          <rect x={house.x + 40} y={house.ductY - 8} width="20" height="29" rx="3" fill={BRAND} />

          <text x={house.x + 105} y="180" textAnchor="middle" fontSize="12" fontWeight="650" fill={INK}>{house.label}</text>
          <rect x={house.x + 40} y="188" width="130" height="18" rx="9" fill={house.fill} />
          <text x={house.x + 105} y="201" textAnchor="middle" fontSize="11.5" fontWeight="650" fill={house.ink}>{house.outcome}</text>
        </g>
      ))}
    </svg>
  );
}

const FIGURES = { blowerDoor: BlowerDoor, lighting: Lighting, duct: Duct };

export default function GuidanceFigure({ name }) {
  const Component = FIGURES[name];
  return Component ? <Component /> : null;
}
