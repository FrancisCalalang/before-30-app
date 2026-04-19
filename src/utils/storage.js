const KEY = 'before30_entries'

export function loadEntries() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}

export function saveEntry(dateStr, type, note) {
  const entries = loadEntries()
  if (!entries[dateStr]) entries[dateStr] = []
  entries[dateStr].push({ type, note, ts: Date.now() })
  localStorage.setItem(KEY, JSON.stringify(entries))
  return entries
}

export function deleteEntry(dateStr, index) {
  const entries = loadEntries()
  if (entries[dateStr]) {
    entries[dateStr].splice(index, 1)
    if (entries[dateStr].length === 0) delete entries[dateStr]
    localStorage.setItem(KEY, JSON.stringify(entries))
  }
  return entries
}
