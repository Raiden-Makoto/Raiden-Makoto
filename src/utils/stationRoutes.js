export const STATION_ROUTES = {
  entrance: { scene: 'entrance', path: '/home', spawn: { x: 0, depth: 0 } },
  concourse: { scene: 'concourse', path: '/concourse', spawn: { x: 0, depth: 0.08 } },
}

export function stationRouteForPath(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  return Object.values(STATION_ROUTES).find((route) => route.path === path) || STATION_ROUTES.entrance
}
