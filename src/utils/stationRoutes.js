import { CONCOURSE } from './concourseMovement.js'
import { TERMINUS } from './terminusMovement.js'

export const STATION_ROUTES = {
  entrance: { scene: 'entrance', path: '/home', spawn: { x: 0, depth: 0 } },
  concourse: { scene: 'concourse', path: '/concourse', spawn: { x: 150, y: CONCOURSE.floorY } },
  terminus: { scene: 'terminus', path: '/terminus', spawn: TERMINUS.spawn },
}

const concourseFromTerminus = {
  ...STATION_ROUTES.concourse,
  spawn: { x: CONCOURSE.width - 160, y: CONCOURSE.stairEnd.y },
}

export function stationRouteForPath(pathname, fromPath) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/platform') return STATION_ROUTES.terminus
  if (path === '/concourse' && fromPath === STATION_ROUTES.terminus.path) return concourseFromTerminus
  return Object.values(STATION_ROUTES).find((route) => route.path === path) || STATION_ROUTES.entrance
}
