import { CONCOURSE } from './concourseMovement.js'
import { TERMINUS } from './terminusMovement.js'
import { projects } from '../data/projects.js'

export const STATION_ROUTES = {
  entrance: { scene: 'entrance', path: '/home', spawn: { x: 0, depth: 0 } },
  concourse: { scene: 'concourse', path: '/concourse', spawn: { x: 150, y: CONCOURSE.floorY } },
  terminus: { scene: 'terminus', path: '/terminus', spawn: TERMINUS.spawn },
  station: { scene: 'station', path: '/station', spawn: TERMINUS.spawn, stationName: 'Station' },
}

export const TERMINUS_DESTINATION = 'Terminus'

export function journeyStationPath(journey) {
  return journey.destination === TERMINUS_DESTINATION
    ? STATION_ROUTES.terminus.path
    : projectStationPath({ title: journey.destination })
}

export function projectStationPath(project) {
  const slug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `/station/${slug}`
}

export const PROJECT_STATION_ROUTES = projects.map((project) => ({
  ...STATION_ROUTES.station,
  path: projectStationPath(project),
  stationName: `${project.title} Station`,
  project,
}))

export function stationJourneyForRoute(route, state) {
  const journey = state?.stationJourney
  if (!['station', 'terminus'].includes(route.scene) || !journey?.destination || !journey.passenger) return null
  if (journeyStationPath(journey) !== route.path) return null
  return journey
}

const concourseFromTerminus = {
  ...STATION_ROUTES.concourse,
  spawn: { x: CONCOURSE.width - 160, y: CONCOURSE.stairEnd.y },
}

export function stationRouteForPath(pathname, fromPath) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/platform') return STATION_ROUTES.terminus
  if (path === '/concourse' && fromPath === STATION_ROUTES.terminus.path) return concourseFromTerminus
  const projectStation = PROJECT_STATION_ROUTES.find((route) => route.path === path)
  if (projectStation) return projectStation
  return Object.values(STATION_ROUTES).find((route) => route.path === path) || STATION_ROUTES.entrance
}
