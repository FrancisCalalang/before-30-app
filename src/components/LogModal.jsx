import { useState, useEffect } from 'react'
import { formatDate, todayStr } from '../utils/dates'

const TYPES = [
  { id: 'workout', label: 'Workout', color: '#e8855a', bg: 'rgba(232,133,90,0.12)',  border: 'rgba(232,133,90,0.28)' },
  { id: 'run',     label: 'Run',     color: '#5b9bd5', bg: 'rgba(91,155,213,0.12)',  border: 'rgba(91,155,213,0.28)' },
  { id: 'moment',  label: 'Moment',  color: '#b08fdc', bg: 'rgba(176,143,220,0.12)', border: 'rgba(176,143,220,0.28)' },
  { id: 'thought', label: 'Thought', color: '#e07fa0', bg: 'rgba(224,127,160,0.12)', border: 'rgba(224,127,160,0.28)' },
]
const TYPE_MAP = Object.fromEntries(TYPES.map((t) => [t.id, t]))

const PLACEHOLDERS = {
  workout: 'What did you do? Lifting, HIIT, yoga...',
  run:     'Distance, pace, how it felt...',
  moment:  'Describe the moment worth remembering...',
  thought: 'What is on your mind?',
}

export default function LogModal({ selectedDay, entries, onSave, onDelete, onClose }) {
  const [type, setType] = useState('workout')
  const [note, setNote] = useState('')

  useEffect(() => { setNote('') }, [selectedDay])

  if (!selectedDay) return null

  const dayEntries = entries[selectedDay] || []
  const today = todayStr()
  const isFuture = selectedDay > today

  function handleSave(e) {
    e.preventDefault()
    if (!note.trim()) return
    onSave(selectedDay, type, note.trim())
    setNote('')
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 40,
          background: 'rgba(8,11,20,0.75)',
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Sheet */}
      <div
        style={{
          position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 50,
          maxWidth: 600, margin: '0 auto',
          background: '#0c101e',
          border: '1px solid var(--card-border)',
          borderBottom: 'none',
          borderRadius: '24px 24px 0 0',
          padding: '0 0 env(safe-area-inset-bottom)',
          maxHeight: '88vh',
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Handle */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 12, paddingBottom: 4, flexShrink: 0 }}>
          <div style={{ width: 36, height: 3, borderRadius: 2, background: 'rgba(201,168,76,0.2)' }} />
        </div>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '12px 24px 16px', flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 500, color: 'var(--ivory)', lineHeight: 1.3 }}>
              {formatDate(selectedDay)}
            </div>
            <div style={{ fontSize: 11, color: 'var(--gold)', marginTop: 3, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {dayEntries.length === 0 ? 'No entries' : `${dayEntries.length} entr${dayEntries.length === 1 ? 'y' : 'ies'}`}
              {selectedDay === today && <span style={{ marginLeft: 8, color: '#7eb8c9' }}>· Today</span>}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ color: 'var(--ivory-dim)', fontSize: 18, background: 'none', border: 'none', cursor: 'pointer', padding: 4, lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        <div style={{ overflowY: 'auto', flex: 1, padding: '0 24px 32px' }}>
          {/* Existing entries */}
          {dayEntries.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              {dayEntries.map((entry, i) => {
                const t = TYPE_MAP[entry.type] || TYPE_MAP.thought
                return (
                  <div
                    key={i}
                    style={{
                      background: t.bg, border: `1px solid ${t.border}`,
                      borderRadius: 14, padding: '12px 14px',
                      display: 'flex', gap: 12, alignItems: 'flex-start',
                      marginBottom: 8,
                    }}
                  >
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: t.color, marginTop: 5, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 9, color: t.color, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4, fontWeight: 500 }}>
                        {t.label}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--ivory)', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                        {entry.note}
                      </div>
                    </div>
                    <button
                      onClick={() => onDelete(selectedDay, i)}
                      style={{ color: 'var(--ivory-faint)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, padding: '0 0 0 4px', flexShrink: 0 }}
                    >
                      ×
                    </button>
                  </div>
                )
              })}
            </div>
          )}

          {/* Add form */}
          {!isFuture && (
            <form onSubmit={handleSave}>
              <div style={{ fontSize: 9, color: 'var(--gold)', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 12 }}>
                Add Entry
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                {TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setType(t.id)}
                    style={{
                      padding: '9px 12px', borderRadius: 10,
                      border: `1px solid ${type === t.id ? t.border : 'rgba(201,168,76,0.1)'}`,
                      background: type === t.id ? t.bg : 'transparent',
                      color: type === t.id ? t.color : 'var(--ivory-dim)',
                      fontSize: 12, fontFamily: 'var(--font-sans)',
                      cursor: 'pointer', transition: 'all 0.15s', fontWeight: type === t.id ? 500 : 300,
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={PLACEHOLDERS[type]}
                rows={4}
                style={{
                  width: '100%', background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(201,168,76,0.12)',
                  borderRadius: 12, padding: '12px 14px',
                  color: 'var(--ivory)', fontSize: 13,
                  fontFamily: 'var(--font-sans)', fontWeight: 300,
                  resize: 'none', outline: 'none', lineHeight: 1.6,
                  caretColor: 'var(--gold)',
                  transition: 'border-color 0.15s',
                }}
                onFocus={(e) => e.target.style.borderColor = 'rgba(201,168,76,0.3)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(201,168,76,0.12)'}
              />
              <button
                type="submit"
                disabled={!note.trim()}
                style={{
                  marginTop: 10, width: '100%', padding: '12px',
                  borderRadius: 12,
                  border: '1px solid rgba(201,168,76,0.22)',
                  background: 'rgba(201,168,76,0.08)',
                  color: 'var(--gold)',
                  fontSize: 13, fontFamily: 'var(--font-sans)', fontWeight: 400,
                  cursor: 'pointer', transition: 'all 0.15s',
                  opacity: note.trim() ? 1 : 0.35,
                  letterSpacing: '0.06em',
                }}
              >
                Save Entry
              </button>
            </form>
          )}

          {isFuture && (
            <div style={{ textAlign: 'center', color: 'var(--ivory-dim)', fontSize: 12, paddingTop: 8, fontStyle: 'italic' }}>
              This day hasn't arrived yet.
            </div>
          )}
        </div>
      </div>
    </>
  )
}
