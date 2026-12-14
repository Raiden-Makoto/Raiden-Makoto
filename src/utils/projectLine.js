import { projects } from '../data/projects.js'

export const PROJECT_LINE_PROJECTS = [...projects].sort((a, b) => (a.releaseDate || '').localeCompare(b.releaseDate || ''))

export function projectTravelDirection(from, to) {
  const origin = PROJECT_LINE_PROJECTS.findIndex((item) => item.title === from?.title)
  const destination = PROJECT_LINE_PROJECTS.findIndex((item) => item.title === to?.title)
  return destination < origin ? -1 : 1
}

export function neighboringProjects(project) {
  const index = PROJECT_LINE_PROJECTS.findIndex((item) => item.title === project?.title)
  return {
    previous: index > 0 ? PROJECT_LINE_PROJECTS[index - 1] : null,
    next: index >= 0 && index < PROJECT_LINE_PROJECTS.length - 1 ? PROJECT_LINE_PROJECTS[index + 1] : null,
  }
}
