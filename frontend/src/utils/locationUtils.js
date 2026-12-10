const CITY_ALIASES = new Map([['bangalore', 'Bengaluru']])

export function normalizeCityName(value) {
  if (typeof value !== 'string') return ''

  const city = value.trim()
  if (!city) return ''

  return (
    CITY_ALIASES.get(city.toLowerCase()) ||
    `${city.charAt(0).toUpperCase()}${city.slice(1)}`
  )
}

export function getUniqueCityNames(cities = []) {
  const uniqueCities = new Map()

  for (const rawCity of cities) {
    if (typeof rawCity !== 'string') continue

    const city = normalizeCityName(rawCity)
    const key = city.toLowerCase()
    if (!key || key === 'all' || uniqueCities.has(key)) continue

    uniqueCities.set(key, city)
  }

  return Array.from(uniqueCities.values())
}

export function getProjectCityName(project) {
  const city = typeof project?.city === 'string' ? project.city.trim() : ''
  if (city) return normalizeCityName(city)

  const location =
    typeof project?.location === 'string' ? project.location : ''
  return normalizeCityName(location.split(',').pop()?.trim() || '')
}

export function getProjectCityNames(projects = []) {
  return getUniqueCityNames(projects.map(getProjectCityName))
}
