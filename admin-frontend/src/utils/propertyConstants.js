export const PROJECT_STATUSES = [
  'Available',
  'Reserved',
  'Upcoming',
  'Under Construction',
  'Completed',
  'Sold',
]

export const PROPERTY_CITIES = [
  'Bengaluru',
  'Delhi NCR',
  'Hyderabad',
  'Magadi',
  'Mumbai',
  'Pune',
]

export function normalizePropertyCity(value) {
  const city = typeof value === 'string' ? value.trim() : ''
  if (!city) return ''

  const normalized = city.toLowerCase()
  if (normalized === 'bangalore') return 'Bengaluru'

  return PROPERTY_CITIES.find((option) => option.toLowerCase() === normalized) || city
}
