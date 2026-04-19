// viewBox 500×520, center at (250, 240)
const CX = 250
const CY = 240

const RINGS = [110, 165, 225]

// angle: degrees (0=right, 90=down, SVG convention)
const PLANET_DEFS = [
  { key: 'logged',   label: 'Entries',  ring: 110, angle: 130,  color: '#c9a84c' },
  { key: 'elapsed',  label: 'Elapsed',  ring: 110, angle: 305,  color: '#7eb8c9' },
  { key: 'workouts', label: 'Workouts', ring: 165, angle: 280,  color: '#e8855a' },
  { key: 'runs',     label: 'Runs',     ring: 165, angle: 20,   color: '#5b9bd5' },
  { key: 'moments',  label: 'Moments',  ring: 165, angle: 155,  color: '#b08fdc' },
  { key: 'thoughts', label: 'Thoughts', ring: 225, angle: 220,  color: '#e07fa0' },
  { key: 'miles',    label: 'Miles',    ring: 225, angle: 62,   color: '#5cc8b8' },
]

function toRad(deg) { return (deg * Math.PI) / 180 }
function px(angle, r) {
  return { x: CX + r * Math.cos(toRad(angle)), y: CY + r * Math.sin(toRad(angle)) }
}

function Planet({ def, value }) {
  const { x, y } = px(def.angle, def.ring)
  const r = 10
  const val = value ?? '—'
  return (
    <g>
      {/* glow layers */}
      <circle cx={x} cy={y} r={r + 16} fill={def.color} opacity="0.06" />
      <circle cx={x} cy={y} r={r + 8}  fill={def.color} opacity="0.1" />
      {/* planet body */}
      <circle cx={x} cy={y} r={r} fill={def.color} />
      <circle cx={x} cy={y} r={r} fill="url(#planetShine)" />
      {/* value */}
      <text
        x={x} y={y + r + 16}
        textAnchor="middle"
        fontFamily="'Playfair Display', serif"
        fontSize="15"
        fontWeight="500"
        fill="#e8dfc8"
      >
        {val}
      </text>
      {/* label */}
      <text
        x={x} y={y + r + 28}
        textAnchor="middle"
        fontFamily="'Jost', sans-serif"
        fontSize="8.5"
        fontWeight="400"
        fill="#c9a84c"
        letterSpacing="1.2"
      >
        {def.label.toUpperCase()}
      </text>
    </g>
  )
}

export default function SolarSystem({ daysLeft, stats }) {
  return (
    <div style={{ width: '100%', maxWidth: 540, margin: '0 auto' }}>
      <svg
        viewBox="0 0 500 520"
        width="100%"
        xmlns="http://www.w3.org/2000/svg"
        overflow="visible"
      >
        <defs>
          {/* Sun gradient */}
          <radialGradient id="sunGrad" cx="38%" cy="32%" r="65%">
            <stop offset="0%"   stopColor="#fff8e1" />
            <stop offset="40%"  stopColor="#f0c040" />
            <stop offset="100%" stopColor="#8a5e10" />
          </radialGradient>
          {/* Planet shine overlay */}
          <radialGradient id="planetShine" cx="30%" cy="25%" r="60%">
            <stop offset="0%"   stopColor="white" stopOpacity="0.35" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          {/* Sun outer glow filter */}
          <filter id="sunGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="22" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="softGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Orbit rings */}
        {RINGS.map((r) => (
          <circle
            key={r}
            cx={CX} cy={CY} r={r}
            fill="none"
            stroke="#c9a84c"
            strokeWidth="0.6"
            strokeOpacity="0.14"
            strokeDasharray="3 5"
          />
        ))}

        {/* Subtle orbit tick marks */}
        {RINGS.map((r) =>
          Array.from({ length: 12 }, (_, i) => {
            const a = toRad(i * 30)
            const inner = r - 4
            const outer = r + 4
            return (
              <line
                key={`${r}-${i}`}
                x1={CX + inner * Math.cos(a)} y1={CY + inner * Math.sin(a)}
                x2={CX + outer * Math.cos(a)} y2={CY + outer * Math.sin(a)}
                stroke="#c9a84c"
                strokeWidth="0.5"
                strokeOpacity="0.1"
              />
            )
          })
        )}

        {/* Sun: outer ambient glow */}
        <circle cx={CX} cy={CY} r={95} fill="#c9a84c" opacity="0.04" />
        <circle cx={CX} cy={CY} r={72} fill="#f0c040" opacity="0.07" filter="url(#sunGlow)" />

        {/* Sun core */}
        <circle cx={CX} cy={CY} r={50} fill="url(#sunGrad)" filter="url(#softGlow)" />
        <circle cx={CX} cy={CY} r={50} fill="url(#sunGrad)" />

        {/* Days left number */}
        <text
          x={CX} y={CY + 10}
          textAnchor="middle"
          fontFamily="'Playfair Display', serif"
          fontSize="36"
          fontWeight="600"
          fill="#080b14"
        >
          {daysLeft.toLocaleString()}
        </text>
        <text
          x={CX} y={CY + 24}
          textAnchor="middle"
          fontFamily="'Jost', sans-serif"
          fontSize="7"
          fontWeight="400"
          fill="#080b14"
          letterSpacing="1.5"
          opacity="0.75"
        >
          DAYS LEFT
        </text>

        {/* Planets */}
        {PLANET_DEFS.map((def) => (
          <Planet key={def.key} def={def} value={stats[def.key]} />
        ))}
      </svg>
    </div>
  )
}
