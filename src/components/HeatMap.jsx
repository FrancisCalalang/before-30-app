import { useMemo } from 'react'
import { todayStr } from '../utils/dates'

const TYPE_COLORS = {
  workout: '#e8855a',
  run:     '#5b9bd5',
  moment:  '#b08fdc',
  thought: '#e07fa0',
  multi:   '#c9a84c',
  today:   'rgba(201,168,76,0.18)',
  empty:   'rgba(232,223,200,0.05)',
  future:  'rgba(232,223,200,0.025)',
}
const TYPE_BORDER = {
  workout: '#c4623a',
  run:     '#3a79b0',
  moment:  '#9068c4',
  thought: '#c4588a',
  multi:   '#a07a28',
  today:   'rgba(201,168,76,0.4)',
  empty:   'rgba(232,223,200,0.08)',
  future:  'rgba(232,223,200,0.04)',
}

function getCellColor(dateStr, entries) {
  const today = todayStr()
  const day = entries[dateStr] || []
  if (day.length === 0) {
    if (dateStr > today) return 'future'
    if (dateStr === today) return 'today'
    return 'empty'
  }
  const types = [...new Set(day.map((e) => e.type))]
  return types.length > 1 ? 'multi' : types[0]
}

export default function HeatMap({ days, entries, onSelectDay, selectedDay }) {
  const today = todayStr()

  const weeks = useMemo(() => {
    if (!days.length) return []
    const dow = new Date(days[0] + 'T00:00:00').getDay()
    const padded = Array(dow).fill(null).concat(days)
    const out = []
    for (let i = 0; i < padded.length; i += 7) out.push(padded.slice(i, i + 7))
    return out
  }, [days])

  const monthLabels = useMemo(() => {
    const labels = []
    let last = null
    weeks.forEach((week, wi) => {
      const first = week.find(Boolean)
      if (!first) return
      const m = new Date(first + 'T00:00:00').getMonth()
      if (m !== last) {
        labels.push({ wi, label: new Date(first + 'T00:00:00').toLocaleString('default', { month: 'short' }) })
        last = m
      }
    })
    return labels
  }, [weeks])

  const CELL = 11, GAP = 3

  return (
    <div style={{ overflowX: 'auto', paddingBottom: 8 }}>
      <div style={{ minWidth: weeks.length * (CELL + GAP) + 44 }}>
        {/* Month labels */}
        <div style={{ display: 'flex', marginBottom: 6, paddingLeft: 38 }}>
          {weeks.map((_, wi) => {
            const lbl = monthLabels.find((l) => l.wi === wi)
            return (
              <div key={wi} style={{ width: CELL + GAP, flexShrink: 0, fontSize: 9, color: 'var(--gold)', letterSpacing: '0.08em', fontFamily: 'var(--font-sans)' }}>
                {lbl ? lbl.label.toUpperCase() : ''}
              </div>
            )
          })}
        </div>

        <div style={{ display: 'flex', gap: 0 }}>
          {/* Day labels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: GAP, width: 34, marginRight: 4 }}>
            {['S','M','T','W','T','F','S'].map((d, i) => (
              <div key={i} style={{ height: CELL, lineHeight: `${CELL}px`, fontSize: 8, color: 'rgba(201,168,76,0.35)', textAlign: 'right', paddingRight: 4 }}>
                {i % 2 === 1 ? d : ''}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div style={{ display: 'flex', gap: GAP }}>
            {weeks.map((week, wi) => (
              <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: GAP }}>
                {Array(7).fill(null).map((_, di) => {
                  const ds = week[di]
                  if (!ds) return <div key={di} style={{ width: CELL, height: CELL }} />
                  const ck = getCellColor(ds, entries)
                  const isSel = ds === selectedDay
                  const isToday = ds === today
                  return (
                    <div
                      key={di}
                      onClick={() => onSelectDay(ds)}
                      title={ds}
                      style={{
                        width: CELL, height: CELL,
                        background: TYPE_COLORS[ck],
                        border: `1px solid ${isSel ? 'var(--gold)' : TYPE_BORDER[ck]}`,
                        borderRadius: 2,
                        cursor: 'pointer',
                        transition: 'transform 0.1s',
                        outline: isToday && !isSel ? '1px solid rgba(201,168,76,0.5)' : 'none',
                        outlineOffset: 1,
                        boxShadow: isSel ? `0 0 6px rgba(201,168,76,0.5)` : 'none',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.25)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 16, marginTop: 16, paddingLeft: 38, flexWrap: 'wrap' }}>
          {[
            { key: 'workout', label: 'Workout' },
            { key: 'run',     label: 'Run' },
            { key: 'moment',  label: 'Moment' },
            { key: 'thought', label: 'Thought' },
            { key: 'multi',   label: 'Multiple' },
            { key: 'empty',   label: 'Empty' },
          ].map(({ key, label }) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 9, height: 9, background: TYPE_COLORS[key], border: `1px solid ${TYPE_BORDER[key]}`, borderRadius: 2 }} />
              <span style={{ fontSize: 9.5, color: 'rgba(201,168,76,0.5)', letterSpacing: '0.08em', fontFamily: 'var(--font-sans)' }}>
                {label.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
