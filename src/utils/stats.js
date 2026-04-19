export function computeAllTimeStats(entries) {
  let total = 0, workouts = 0, runs = 0, moments = 0, thoughts = 0
  Object.values(entries).forEach((day) => {
    day.forEach((e) => {
      total++
      if (e.type === 'workout') workouts++
      else if (e.type === 'run') runs++
      else if (e.type === 'moment') moments++
      else if (e.type === 'thought') thoughts++
    })
  })
  return { total, workouts, runs, moments, thoughts }
}

export function computeWeeklyStats(entries) {
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay())
  weekStart.setHours(0, 0, 0, 0)

  const result = { total: 0, workouts: 0, runs: 0, moments: 0, thoughts: 0 }
  Object.entries(entries).forEach(([dateStr, day]) => {
    if (new Date(dateStr + 'T00:00:00') >= weekStart) {
      day.forEach((e) => {
        result.total++
        if (e.type === 'workout') result.workouts++
        else if (e.type === 'run') result.runs++
        else if (e.type === 'moment') result.moments++
        else if (e.type === 'thought') result.thoughts++
      })
    }
  })
  return result
}

export function getStravaCachedMiles() {
  try {
    const c = JSON.parse(localStorage.getItem('before30_strava_cache') || 'null')
    return c?.data?.totalMiles ?? null
  } catch { return null }
}
