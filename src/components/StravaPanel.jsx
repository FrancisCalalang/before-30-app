import { useState, useEffect } from 'react'

const CREDS_KEY = 'before30_strava_creds'
const CACHE_KEY = 'before30_strava_cache'
const CACHE_TTL = 15 * 60 * 1000

// Stored creds shape: { clientId, clientSecret, accessToken, refreshToken, expiresAt }
function loadCreds() {
  try { return JSON.parse(localStorage.getItem(CREDS_KEY) || 'null') } catch { return null }
}
function saveCreds(c) { localStorage.setItem(CREDS_KEY, JSON.stringify(c)) }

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

// Returns a valid access token, refreshing if needed
async function getValidToken(creds) {
  const nowSec = Math.floor(Date.now() / 1000)
  if (creds.expiresAt && nowSec < creds.expiresAt - 300) {
    return { token: creds.accessToken, creds }
  }
  // Refresh
  const res = await fetch('https://www.strava.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: creds.clientId,
      client_secret: creds.clientSecret,
      refresh_token: creds.refreshToken,
      grant_type: 'refresh_token',
    }),
  })
  if (!res.ok) throw new Error('Token refresh failed')
  const data = await res.json()
  const updated = {
    ...creds,
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: data.expires_at,
  }
  saveCreds(updated)
  return { token: updated.accessToken, creds: updated }
}

// Exchange auth code for tokens
async function exchangeCode(clientId, clientSecret, code) {
  const res = await fetch('https://www.strava.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, grant_type: 'authorization_code' }),
  })
  if (!res.ok) throw new Error('Code exchange failed')
  return res.json()
}

// ─── Steps: 'idle' | 'enterCreds' | 'authorize' | 'enterCode' | 'connected'
export default function StravaPanel() {
  const [creds, setCreds]           = useState(() => loadCreds())
  const [step, setStep]             = useState('idle')
  const [clientId, setClientId]     = useState('')
  const [clientSecret, setClientSecret] = useState('')
  const [authCode, setAuthCode]     = useState('')
  const [data, setData]             = useState(null)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState('')

  const isConnected = !!(creds?.accessToken)

  useEffect(() => {
    if (isConnected) fetchActivities()
  }, [isConnected])

  async function fetchActivities() {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')
      if (cached && Date.now() - cached.ts < CACHE_TTL) { setData(cached.data); return }
    } catch {}

    setLoading(true); setError('')
    try {
      const { token, creds: refreshedCreds } = await getValidToken(creds)
      setCreds(refreshedCreds)

      const after = Math.floor(new Date(new Date().getFullYear(), 0, 1).getTime() / 1000)
      const res = await fetch(
        `https://www.strava.com/api/v3/athlete/activities?after=${after}&per_page=200`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      if (res.status === 401) { handleDisconnect(); setError('Session expired — reconnect.'); return }
      if (!res.ok) throw new Error(`Strava ${res.status}`)

      const activities = await res.json()
      const runs = activities.filter((a) => a.type === 'Run' || a.sport_type === 'Run')
      const yearRuns = runs.filter((a) => isThisYear(a.start_date))
      const weekRuns = runs.filter((a) => isThisWeek(a.start_date))
      const result = {
        totalMiles: metersToMiles(yearRuns.reduce((s, a) => s + a.distance, 0)),
        weekMiles:  metersToMiles(weekRuns.reduce((s, a) => s + a.distance, 0)),
        runCount:   yearRuns.length,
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

  async function handleCodeSubmit(e) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const data = await exchangeCode(clientId, clientSecret, authCode.trim())
      const newCreds = {
        clientId,
        clientSecret,
        accessToken:  data.access_token,
        refreshToken: data.refresh_token,
        expiresAt:    data.expires_at,
      }
      saveCreds(newCreds)
      setCreds(newCreds)
      setStep('idle')
    } catch (e) {
      setError('Could not exchange code. Check credentials and try again.')
    } finally { setLoading(false) }
  }

  function handleDisconnect() {
    localStorage.removeItem(CREDS_KEY); localStorage.removeItem(CACHE_KEY)
    setCreds(null); setData(null); setError(''); setStep('idle')
    setClientId(''); setClientSecret(''); setAuthCode('')
  }

  const authUrl = clientId
    ? `https://www.strava.com/oauth/authorize?client_id=${clientId}&response_type=code&redirect_uri=http://localhost&scope=activity:read_all&approval_prompt=auto`
    : ''

  const card = { background: 'var(--card)', border: '1px solid var(--card-border)', borderRadius: 20, padding: '28px 28px 24px' }
  const stravaLogo = (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="#fc4c02">
      <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169"/>
    </svg>
  )
  const inputStyle = { width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(201,168,76,0.15)', borderRadius: 10, padding: '10px 14px', color: 'var(--ivory)', fontSize: 12, fontFamily: 'var(--font-sans)', outline: 'none', caretColor: 'var(--gold)', marginBottom: 8 }
  const btnPrimary = { width: '100%', padding: '10px', borderRadius: 10, border: '1px solid rgba(201,168,76,0.25)', background: 'rgba(201,168,76,0.1)', color: 'var(--gold)', fontSize: 12, fontFamily: 'var(--font-sans)', cursor: 'pointer', letterSpacing: '0.06em' }
  const btnGhost = { padding: '10px 16px', borderRadius: 10, border: '1px solid rgba(201,168,76,0.1)', background: 'transparent', color: 'var(--ivory-dim)', fontSize: 12, fontFamily: 'var(--font-sans)', cursor: 'pointer' }
  const label = { display: 'block', fontSize: 9, color: 'var(--gold)', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 5 }

  // ── Not connected ──
  if (!isConnected) {
    return (
      <div style={card}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 500, color: 'var(--ivory)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            {stravaLogo} Running
          </div>
          <div style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Strava · Year to date</div>
        </div>

        {error && <p style={{ color: '#e07fa0', fontSize: 11, marginBottom: 12 }}>{error}</p>}

        {/* Step 0: initial button */}
        {step === 'idle' && (
          <button onClick={() => setStep('enterCreds')} style={btnPrimary}>
            Connect Strava
          </button>
        )}

        {/* Step 1: enter client ID + secret */}
        {step === 'enterCreds' && (
          <div>
            <div style={{ fontSize: 10, color: 'var(--ivory-dim)', marginBottom: 14, lineHeight: 1.6 }}>
              Enter your Strava API credentials from{' '}
              <span style={{ color: 'var(--gold)' }}>strava.com/settings/api</span>
            </div>
            <label style={label}>Client ID</label>
            <input style={inputStyle} value={clientId} onChange={(e) => setClientId(e.target.value)} placeholder="e.g. 12345" autoFocus />
            <label style={label}>Client Secret</label>
            <input style={inputStyle} type="password" value={clientSecret} onChange={(e) => setClientSecret(e.target.value)} placeholder="Long string from settings" />
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button
                onClick={() => setStep('authorize')}
                disabled={!clientId || !clientSecret}
                style={{ ...btnPrimary, flex: 1, opacity: clientId && clientSecret ? 1 : 0.35 }}
              >
                Next →
              </button>
              <button onClick={() => setStep('idle')} style={btnGhost}>Cancel</button>
            </div>
          </div>
        )}

        {/* Step 2: open auth URL */}
        {step === 'authorize' && (
          <div>
            <div style={{ fontSize: 10, color: 'var(--ivory-dim)', marginBottom: 14, lineHeight: 1.7 }}>
              Open this link in your browser, click <strong style={{ color: 'var(--ivory)' }}>Authorize</strong>, then copy the{' '}
              <code style={{ color: 'var(--gold)', fontSize: 10 }}>code=</code> value from the URL you're redirected to.
            </div>
            <a
              href={authUrl}
              target="_blank"
              rel="noreferrer"
              style={{ display: 'block', padding: '10px 14px', borderRadius: 10, background: 'rgba(252,76,2,0.08)', border: '1px solid rgba(252,76,2,0.2)', color: '#fc4c02', fontSize: 11, textAlign: 'center', textDecoration: 'none', marginBottom: 12 }}
            >
              Open Strava Authorization ↗
            </a>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setStep('enterCode')} style={{ ...btnPrimary, flex: 1 }}>I have my code →</button>
              <button onClick={() => setStep('enterCreds')} style={btnGhost}>Back</button>
            </div>
          </div>
        )}

        {/* Step 3: paste code */}
        {step === 'enterCode' && (
          <form onSubmit={handleCodeSubmit}>
            <label style={label}>Authorization Code</label>
            <input
              style={inputStyle}
              value={authCode}
              onChange={(e) => setAuthCode(e.target.value)}
              placeholder="Paste code from redirect URL"
              autoFocus
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button type="submit" disabled={!authCode.trim() || loading} style={{ ...btnPrimary, flex: 1, opacity: authCode.trim() && !loading ? 1 : 0.35 }}>
                {loading ? 'Connecting…' : 'Connect'}
              </button>
              <button type="button" onClick={() => setStep('authorize')} style={btnGhost}>Back</button>
            </div>
          </form>
        )}
      </div>
    )
  }

  // ── Connected ──
  return (
    <div style={card}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: data && !loading ? 0 : 16 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 18, fontWeight: 500, color: 'var(--ivory)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            {stravaLogo} Running
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} title="Auto-refresh enabled" />
          </div>
          <div style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Strava · Year to date</div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={() => { localStorage.removeItem(CACHE_KEY); fetchActivities() }} style={{ fontSize: 16, color: 'var(--ivory-dim)', background: 'none', border: 'none', cursor: 'pointer' }} title="Refresh">↻</button>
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
