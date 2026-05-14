export function toDateKey(d) {
  const x = d instanceof Date ? d : new Date(d)
  const y = x.getFullYear()
  const m = String(x.getMonth() + 1).padStart(2, '0')
  const day = String(x.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseDateKey(key) {
  const [y, m, d] = String(key).split('-').map(Number)
  if (!y || !m || !d) return new Date()
  return new Date(y, m - 1, d)
}

export function startOfMonth(date) {
  const d = new Date(date)
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

export function addMonths(date, delta) {
  const d = new Date(date)
  d.setMonth(d.getMonth() + delta)
  return d
}

export function monthMatrix(anchorDate) {
  const start = startOfMonth(anchorDate)
  const year = start.getFullYear()
  const month = start.getMonth()
  const firstDow = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  let day = 1 - firstDow
  while (day <= daysInMonth) {
    const row = []
    for (let i = 0; i < 7; i++) {
      const cur = new Date(year, month, day)
      row.push({ date: cur, inMonth: cur.getMonth() === month })
      day += 1
    }
    cells.push(row)
  }
  return cells
}

export function addDays(date, delta) {
  const d = new Date(date)
  d.setDate(d.getDate() + delta)
  return d
}

export function weekRange(anchorDate) {
  const d = new Date(anchorDate)
  const dow = d.getDay()
  const start = addDays(d, -dow)
  start.setHours(0, 0, 0, 0)
  const days = []
  for (let i = 0; i < 7; i++) days.push(addDays(start, i))
  return days
}
