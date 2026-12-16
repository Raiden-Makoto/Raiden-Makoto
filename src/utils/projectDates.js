// Helper function to get today's date in EST (UTC-5)
export const getTodayEST = () => {
  const now = new Date()
  // Get current UTC time
  const utcHours = now.getUTCHours()
  const utcDate = now.getUTCDate()
  const utcMonth = now.getUTCMonth()
  const utcYear = now.getUTCFullYear()
  
  // EST is UTC-5, so subtract 5 hours to get EST time
  let estHours = utcHours - 5
  let estDate = utcDate
  let estMonth = utcMonth
  let estYear = utcYear
  
  // Handle day rollover
  if (estHours < 0) {
    estHours += 24
    estDate--
    if (estDate < 1) {
      estMonth--
      if (estMonth < 0) {
        estMonth = 11
        estYear--
      }
      estDate = new Date(estYear, estMonth + 1, 0).getDate()
    }
  }
  
  // Return midnight EST as UTC (midnight EST = 5:00 AM UTC)
  return new Date(Date.UTC(estYear, estMonth, estDate, 5, 0, 0, 0))
}

// Helper function to parse release date as EST midnight
export const parseDateEST = (dateString) => {
  if (!dateString) return null
  // Parse as YYYY-MM-DD and interpret as EST midnight
  // EST midnight = 5:00 AM UTC on the same date
  const [year, month, day] = dateString.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day, 5, 0, 0, 0))
}

export function isProjectUpcoming(project, today = getTodayEST()) {
  const releaseDate = parseDateEST(project?.releaseDate)
  return Boolean(releaseDate && releaseDate > today)
}

export function daysUntilProjectRelease(project, today = getTodayEST()) {
  const releaseDate = parseDateEST(project?.releaseDate)
  return releaseDate ? Math.max(0, Math.ceil((releaseDate - today) / 86400000)) : 0
}

