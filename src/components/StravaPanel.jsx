import { useState, useEffect } from 'react'

const TOKEN_KEY = 'before30_strava_token'
const CACHE_KEY = 'before30_strava_cache'
const CACHE_TTL = 15 * 60 * 1000

function metersToMiles(m) { return (m / 1609.344).toFixed(1) }

function isThisWeek(dateStr) {
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay())
  weekStart.setHours(0, 0, 0, 0)
  return new Date(dateStr) >= weekStart
}

function isThisYear(dateStr) {
  return new Date(dateStr).getFullYear() === new Date().getFullYear()
}

export default function StravaPanel() {
  const [token, setToken]           = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [inputToken, setInputToken] = useState('')
  const [data, setData]             = useState(null)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState('')
  const [showInput, setShowInput]   = useState(false)

  useEffect(() => { if (token) fetchActivities(token) }, [token])

  async function fetchActivities(accessToken) {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')
      if (cached && Date.now() - cached.ts < CACHE_TTL) { setData(cached.data); return }
    } catch {}

    setLoading(true); setError('')
    try {
      const after = Math.floor(new Date(new Date().getFullYear(), 0, 1).getTime() / 1000)
      const res = await fetch(
        `https://www.strava.com/api/v3/athlete/activities?after=${after}&per_page=200`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      )
      if (res.status === 401) {
        setError('Token expired. Please reconnect.')
        localStorage.removeItem(TOKEN_KEY); setToken(''); setLoading(false); return
      }
      if (!res.ok) throw new Error(`Strava ${res.status}`)
      const activities = await res.json()
      const runs = activities.filter((a) => a.type === 'Run' || a.sport_type === 'Run')
      const yearRuns = runs.filter((a) => isThisYear(a.start_date))
      const weekRuns = runs.filter((a) => isThisWeek(a.start_date))
      const result = {
        totalMiles: metersToMiles(yearRuns.reduce((s, a) => s + a.distance, 0)),
        weekMiles:  metersToMiles(weekRuns.reduce((s, a) => s + a.distance, 0)),
        runCount:   yearRuns.length,
        weekCount:  weekRuns.length,
        lastRun:    yearRuns[0]
          ? { name: yearRuns[0].name, miles: metersToMiles(yearRuns[0].distance) }
          : null,
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: result }))
      setData(result)
    } catch (e) {
      setError(e.message || 'Failed to fetch.')
    } finally { setLoading(false) }
  }

  function handleConnect(e) {
    e.preventDefault()
    const t = inputToken.trim()
    if (!t) return
    localStorage.setItem(TOKEN_KEY, t)
    localStorage.removeItem(CACHE_KEY)
    setToken(t); setInputToken(''); setShowInput(false)
  }

  function handleDisconnect() {
    localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(CACHE_KEY)
    setToken(''); setData(null); setError('')
  }

  const card = { background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 20, padding: '28px 28px 24px' }
  const stravaLogo = (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="#fc4c02">
      <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169"/>
    </svg>
  )

  if (!token) {
    return (
      <div style={card}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 500, color: 'var(--ivory)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
              {stravaLogo} Running
            </div>
            <div style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              Strava · Year to date
            </div>
          </div>
        </div>

        {!showInput ? (
          <button
            onClick={() => setShowInput(true)}
            style={{ width: '100%', padding: '11px', borderRadius: 12, border: '1px solid rgba(201,168,76,0.15)', background: 'transparent', color: 'var(--ivory-mid)', fontSize: 12, fontFamily: 'var(--font-sans)', cursor: 'pointer', letterSpacing: '0.06em', transition: 'all 0.15s' }}
          >
            Connect Strava
          </button>
        ) : (
          <form onSubmit={handleConnect} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              type="text" value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              placeholder="Paste access token…"
              autoFocus
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(201,168,76,0.15)', borderRadius: 10, padding: '10px 14px', color: 'var(--ivory)', fontSize: 12, fontFamily: 'var(--font-sans)', outline: 'none', caretColor: 'var(--gold)' }}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" disabled={!inputToken.trim()} style={{ flex: 1, padding: '9px', borderRadius: 10, border: '1px solid rgba(252,76,2,0.2)', background: 'rgba(252,76,2,0.08)', color: '#fc4c02', fontSize: 12, fontFamily: 'var(--font-sans)', cursor: 'pointer', opacity: inputToken.trim() ? 1 : 0.35 }}>
                Connect
              </button>
              <button type="button" onClick={() => setShowInput(false)} style={{ padding: '9px 16px', borderRadius: 10, border: '1px solid rgba(201,168,76,0.1)', background: 'transparent', color: 'var(--ivory-dim)', fontSize: 12, fontFamily: 'var(--font-sans)', cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
            <p style={{ fontSize: 10, color: 'var(--ivory-faint)', margin: 0, lineHeight: 1.5 }}>
              Token from strava.com/settings/api — stored in your browser only.
            </p>
          </form>
        )}
      </div>
    )
  }

  return (
    <div style={card}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: loading || error ? 16 : 0 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 500, color: 'var(--ivory)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            {stravaLogo} Running
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            Strava · Year to date
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={() => { localStorage.removeItem(CACHE_KEY); fetchActivities(token) }} style={{ fontSize: 16, color: 'var(--ivory-dim)', background: 'none', border: 'none', cursor: 'pointer' }} title="Refresh">↻</button>
          <button onClick={handleDisconnect} style={{ fontSize: 11, color: 'var(--ivory-faint)', background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.06em' }}>Disconnect</button>
        </div>
      </div>

      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ivory-dim)', fontSize: 12, marginTop: 12 }}>
          <div style={{ width: 12, height: 12, border: '1.5px solid rgba(201,168,76,0.3)', borderTopColor: 'var(--gold)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          Fetching runs…
        </div>
      )}
      {error && <p style={{ color: '#e07fa0', fontSize: 12, margin: '12px 0 0' }}>{error}</p>}

      {data && !loading && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 20 }}>
            {[
              { val: data.totalMiles, lbl: 'Miles this year' },
              { val: data.weekMiles,  lbl: 'Miles this week' },
              { val: data.runCount,   lbl: 'Runs this year'  },
            ].map(({ val, lbl }) => (
              <div key={lbl} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 500, color: 'var(--ivory)', lineHeight: 1.1 }}>{val}</div>
                <div style={{ fontSize: 9.5, color: 'var(--ivory-dim)', marginTop: 5, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{lbl}</div>
              </div>
            ))}
          </div>
          {data.lastRun && (
            <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid rgba(201,168,76,0.08)' }}>
              <div style={{ fontSize: 9, color: 'var(--gold)', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 6 }}>Last Run</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--ivory-mid)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{data.lastRun.name}</span>
                <span style={{ fontSize: 12, color: 'var(--ivory-dim)', flexShrink: 0, marginLeft: 8 }}>{data.lastRun.miles} mi</span>
              </div>
            </div>
          )}
        </>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
