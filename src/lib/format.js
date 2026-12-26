const day = (iso) => new Date(`${iso}T00:00:00`)

// "2025-07-01" -> "July 2025"
export const formatDate = (iso) => day(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })

// "2025-06-26", "2025-06-30" -> "26–30 June 2025"
export const formatDays = (start, end) => {
  const full = (iso) => day(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  if (!end || end === start) return full(start)
  if (start.slice(0, 7) === end.slice(0, 7)) return `${day(start).getDate()}–${full(end)}`
  if (start.slice(0, 4) === end.slice(0, 4)) return `${full(start).replace(/ \d{4}$/, '')} – ${full(end)}`
  return `${full(start)} – ${full(end)}`
}

// Today in Kathmandu, as "2025-06-26"
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kathmandu' })
