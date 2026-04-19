import { useState } from 'react'
import Starfield from './Starfield'

export default function BirthdaySetup({ onSave }) {
  const [date, setDate]   = useState('')
  const [error, setError] = useState('')

  const today = new Date().toISOString().split('T')[0]

  function handleSubmit(e) {
    e.preventDefault()
    if (!date) { setError('Please enter your 30th birthday.'); return }
    if (date <= today) { setError('Your 30th birthday must be in the future.'); return }
    onSave(date)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20px', position: 'relative' }}>
      <Starfield />

      <div style={{ maxWidth: 420, width: '100%', position: 'relative', zIndex: 1 }}>
        {/* Icon */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 40, marginBottom: 24 }}>🦋</div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 30, fontWeight: 500, color: 'var(--ivory)', margin: '0 0 12px', lineHeight: 1.25, letterSpacing: '-0.01em' }}>
            30th Lap Around The Sun
          </h1>
          <p style={{ color: 'var(--ivory-dim)', fontSize: 13, lineHeight: 1.7, margin: 0, fontWeight: 300 }}>
            Track every day that matters before your 30th birthday —<br />
            workouts, moments, thoughts, all in one place.
          </p>
        </div>

        {/* Form */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 20, padding: '32px' }}>
          <form onSubmit={handleSubmit}>
            <label style={{ display: 'block', fontSize: 9.5, color: 'var(--gold)', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: 10, fontFamily: 'var(--font-sans)' }}>
              Your 30th Birthday
            </label>
            <input
              type="date"
              value={date}
              min={today}
              onChange={(e) => { setDate(e.target.value); setError('') }}
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(201,168,76,0.18)',
                borderRadius: 12,
                padding: '13px 16px',
                color: 'var(--ivory)',
                fontSize: 14,
                fontFamily: 'var(--font-sans)',
                outline: 'none',
                cursor: 'pointer',
                caretColor: 'var(--gold)',
              }}
            />
            {error && (
              <p style={{ margin: '8px 0 0', fontSize: 11, color: '#e07fa0' }}>{error}</p>
            )}
            <button
              type="submit"
              style={{
                marginTop: 18, width: '100%',
                padding: '13px',
                background: 'rgba(201,168,76,0.1)',
                border: '1px solid rgba(201,168,76,0.3)',
                borderRadius: 12,
                color: 'var(--gold)',
                fontSize: 13, fontFamily: 'var(--font-sans)',
                fontWeight: 400, cursor: 'pointer',
                letterSpacing: '0.1em',
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(201,168,76,0.16)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(201,168,76,0.1)'}
            >
              Begin
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: 'rgba(201,168,76,0.2)', fontSize: 10.5, marginTop: 20, letterSpacing: '0.06em' }}>
          All data lives in your browser. Nothing is sent anywhere.
        </p>
      </div>
    </div>
  )
}
