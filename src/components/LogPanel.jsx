import { useState } from 'react'
import { formatDate, todayStr } from '../utils/dates'

const TYPES = [
  { id: 'workout', label: 'Workout', color: '#f97316', bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.3)' },
  { id: 'run',     label: 'Run',     color: '#3b82f6', bg: 'rgba(59,130,246,0.12)',  border: 'rgba(59,130,246,0.3)' },
  { id: 'moment',  label: 'Moment',  color: '#a855f7', bg: 'rgba(168,85,247,0.12)', border: 'rgba(168,85,247,0.3)' },
  { id: 'thought', label: 'Thought', color: '#f43f5e', bg: 'rgba(244,63,94,0.12)',  border: 'rgba(244,63,94,0.3)' },
]

const TYPE_MAP = Object.fromEntries(TYPES.map((t) => [t.id, t]))

const PLACEHOLDERS = {
  workout: 'What did you do? (e.g. 45min lifting, HIIT...)',
  run: 'How far, how fast? (e.g. 5k in 25min, easy 8 miles...)',
  moment: 'Describe the moment...',
  thought: 'What are you thinking about?',
}

export default function LogPanel({ selectedDay, entries, onSave, onDelete }) {
  const [type, setType] = useState('workout')
  const [note, setNote] = useState('')

  if (!selectedDay) {
    return (
      <div className="flex items-center justify-center h-32 text-[#374151] text-sm">
        Click a day on the grid to log an entry
      </div>
    )
  }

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
    <div>
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="text-white font-medium text-sm">{formatDate(selectedDay)}</div>
          <div className="text-[#4b5563] text-xs mt-0.5">
            {dayEntries.length === 0
              ? 'No entries yet'
              : `${dayEntries.length} entr${dayEntries.length === 1 ? 'y' : 'ies'}`}
          </div>
        </div>
        {selectedDay === today && (
          <span className="text-[11px] bg-[#1e3a5f] text-blue-300 px-2 py-0.5 rounded-full border border-blue-800">
            Today
          </span>
        )}
      </div>

      {/* Existing entries */}
      {dayEntries.length > 0 && (
        <div className="mb-5 space-y-2">
          {dayEntries.map((entry, i) => {
            const t = TYPE_MAP[entry.type] || TYPE_MAP.thought
            return (
              <div
                key={i}
                style={{ background: t.bg, borderColor: t.border }}
                className="border rounded-xl px-3.5 py-3 flex items-start gap-3"
              >
                <div
                  style={{ background: t.color }}
                  className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div style={{ color: t.color }} className="text-[11px] font-medium uppercase tracking-wider mb-0.5">
                    {t.label}
                  </div>
                  <div className="text-[#d1d5db] text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {entry.note}
                  </div>
                </div>
                <button
                  onClick={() => onDelete(selectedDay, i)}
                  className="text-[#374151] hover:text-red-400 transition-colors text-xs ml-1 shrink-0 mt-0.5"
                  title="Delete entry"
                >
                  ✕
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Add entry form */}
      {!isFuture && (
        <form onSubmit={handleSave} className="border-t border-[#1e1e26] pt-4">
          <div className="text-[11px] text-[#4b5563] uppercase tracking-widest mb-2">Add entry</div>
          {/* Type buttons — 2×2 grid to fit 4 types cleanly */}
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                style={type === t.id ? { background: t.bg, borderColor: t.border, color: t.color } : {}}
                className={`text-xs py-2 rounded-lg border transition-all font-medium ${
                  type === t.id
                    ? ''
                    : 'border-[#1e1e26] text-[#4b5563] hover:border-[#2e2e38] hover:text-[#6b7280]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={PLACEHOLDERS[type]}
            rows={3}
            className="w-full bg-[#0d0d0f] border border-[#1e1e26] rounded-xl px-3.5 py-3 text-sm text-white placeholder-[#374151] focus:outline-none focus:border-[#2e2e38] resize-none transition-colors"
          />
          <button
            type="submit"
            disabled={!note.trim()}
            className="mt-2.5 w-full py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed bg-[#1a1a1f] hover:bg-[#1e1e26] text-white border border-[#2e2e38]"
          >
            Save entry
          </button>
        </form>
      )}

      {isFuture && (
        <div className="border-t border-[#1e1e26] pt-4 text-[#374151] text-xs text-center">
          This day hasn't happened yet.
        </div>
      )}
    </div>
  )
}
