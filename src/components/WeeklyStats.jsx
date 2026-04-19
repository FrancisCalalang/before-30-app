const STATS = [
  { key: 'total',    label: 'Entries',  color: '#c9a84c' },
  { key: 'workouts', label: 'Workouts', color: '#e8855a' },
  { key: 'runs',     label: 'Runs',     color: '#5b9bd5' },
  { key: 'moments',  label: 'Moments',  color: '#b08fdc' },
  { key: 'thoughts', label: 'Thoughts', color: '#e07fa0' },
]

export default function WeeklyStats({ stats }) {
  return (
    <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 20, padding: '28px 28px 24px' }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 500, color: 'var(--ivory)', marginBottom: 4 }}>
          This Week
        </div>
        <div style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Since Sunday
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
        {STATS.map(({ key, label, color }) => (
          <div key={key} style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 36, height: 36,
                borderRadius: '50%',
                background: `${color}18`,
                border: `1px solid ${color}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 8px',
              }}
            >
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 600, color }}>
                {stats[key] ?? 0}
              </span>
            </div>
            <div style={{ fontSize: 9, color: 'var(--ivory-dim)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {label}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
