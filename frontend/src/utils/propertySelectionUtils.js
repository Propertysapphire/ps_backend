import { matchCategoryBucket } from '../services/propertyMapper'
import { getProjectCityName, normalizeCityName } from './locationUtils'

export function normalizePropertyCategory(categoryName = '') {
  const normalized = categoryName.trim().toLocaleLowerCase()
  const bucket = matchCategoryBucket(normalized)
  return bucket === 'other' ? normalized : bucket
}

export function filterProjectsByCategory(projects, category) {
  if (!category) return projects

  const normalizedCategory = normalizePropertyCategory(category)
  return projects.filter(
    (project) =>
      project.category?.name &&
      normalizePropertyCategory(project.category.name) === normalizedCategory,
  )
}

export function filterProjectsByLocation(projects, location) {
  if (!location) return projects

  const normalizedLocation = normalizeCityName(location)
  return projects.filter(
    (project) => getProjectCityName(project) === normalizedLocation,
  )
}
