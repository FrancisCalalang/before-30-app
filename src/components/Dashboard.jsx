import { useState, useEffect, useCallback } from 'react'
import Starfield from './Starfield'
import SolarSystem from './SolarSystem'
import HeatMap from './HeatMap'
import WeeklyStats from './WeeklyStats'
import StravaPanel from './StravaPanel'
import LogModal from './LogModal'
import { getDaysUntil, getAllDays, todayStr } from '../utils/dates'
import { loadEntries, saveEntry, deleteEntry } from '../utils/storage'
import { getDailyQuote } from '../utils/quotes'
import { computeAllTimeStats, computeWeeklyStats, getStravaCachedMiles } from '../utils/stats'

export default function Dashboard({ birthday, onReset }) {
  const [entries, setEntries]       = useState({})
  const [selectedDay, setSelectedDay] = useState(null)
  const [daysLeft, setDaysLeft]     = useState(0)
  const [days, setDays]             = useState([])

  const quote = getDailyQuote()

  useEffect(() => {
    setEntries(loadEntries())
    setDaysLeft(getDaysUntil(birthday))
    setDays(getAllDays(birthday))
  }, [birthday])

  const handleSave = useCallback((dateStr, type, note) => {
    setEntries(saveEntry(dateStr, type, note))
  }, [])

  const handleDelete = useCallback((dateStr, index) => {
    setEntries(deleteEntry(dateStr, index))
  }, [])

  const today = todayStr()
  const elapsed = days.filter((d) => d <= today).length
  const allTime = computeAllTimeStats(entries)
  const weekly  = computeWeeklyStats(entries)
  const miles   = getStravaCachedMiles()

  const solarStats = {
    logged:   allTime.total,
    elapsed,
    workouts: allTime.workouts,
    runs:     allTime.runs,
    moments:  allTime.moments,
    thoughts: allTime.thoughts,
    miles:    miles ?? '—',
  }

  const s = { fontFamily: 'var(--font-sans)' }

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <Starfield />

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '0 20px 80px', position: 'relative', zIndex: 1 }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 28, paddingBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 18 }}>🦋</span>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontWeight: 500, color: 'var(--ivory)', letterSpacing: '0.01em' }}>
              30th Lap Around The Sun
            </span>
          </div>
          <button
            onClick={onReset}
            style={{ fontSize: 10.5, color: 'rgba(201,168,76,0.2)', background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.08em', textTransform: 'uppercase', ...s }}
          >
            Reset
          </button>
        </div>

        {/* ── Thin gold rule ── */}
        <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(201,168,76,0.2) 40%, rgba(201,168,76,0.2) 60%, transparent)', margin: '0 0 40px' }} />

        {/* ── Solar system hero ── */}
        <SolarSystem daysLeft={daysLeft} stats={solarStats} />

        {/* ── Quote ── */}
        <div style={{ textAlign: 'center', maxWidth: 560, margin: '36px auto 48px', padding: '0 16px' }}>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: 16, fontStyle: 'italic', fontWeight: 400, color: 'var(--ivory-mid)', lineHeight: 1.75, margin: '0 0 10px' }}>
            "{quote.text}"
          </p>
          <div style={{ fontSize: 10, color: 'var(--gold)', letterSpacing: '0.16em', textTransform: 'uppercase' }}>
            — {quote.author}
          </div>
        </div>

        {/* ── Thin rule ── */}
        <div style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(201,168,76,0.1) 50%, transparent)', marginBottom: 36 }} />

        {/* ── Two-column panels ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 36 }}>
          <WeeklyStats stats={weekly} />
          <StravaPanel />
        </div>

        {/* ── Activity grid ── */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 20, padding: '28px 28px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 20 }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 500, color: 'var(--ivory)' }}>
              Activity Grid
            </div>
            <div style={{ fontSize: 10, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              {days.length} days · click any cell
            </div>
          </div>
          <HeatMap
            days={days}
            entries={entries}
            onSelectDay={setSelectedDay}
            selectedDay={selectedDay}
          />
        </div>

        {/* ── Footer ── */}
        <div style={{ textAlign: 'center', marginTop: 40, fontSize: 10, color: 'rgba(201,168,76,0.15)', letterSpacing: '0.2em', textTransform: 'uppercase', ...s }}>
          Make it count
        </div>
      </div>

      {/* ── Log modal ── */}
      {selectedDay && (
        <LogModal
          selectedDay={selectedDay}
          entries={entries}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setSelectedDay(null)}
        />
      )}
    </div>
  )
}
