import { useEffect, useSyncExternalStore } from 'react'
import { STATION_ROUTES, stationRouteForPath } from '../utils/stationRoutes'

const NAVIGATION_EVENT = 'station:navigation'

function subscribe(onChange) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(NAVIGATION_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(NAVIGATION_EVENT, onChange)
  }
}

const getPathname = () => window.location.pathname
const getServerPathname = () => '/home'

function navigateStation(scene, replace = false) {
  const route = STATION_ROUTES[scene]
  if (!route || window.location.pathname === route.path) return
  const destination = route.path + window.location.search + (replace ? window.location.hash : '')
  if (replace) window.history.replaceState(null, '', destination)
  else window.history.pushState(null, '', destination)
  window.dispatchEvent(new Event(NAVIGATION_EVENT))
  window.scrollTo(0, 0)
}

export default function useStationRoute() {
  const pathname = useSyncExternalStore(subscribe, getPathname, getServerPathname)
  const route = stationRouteForPath(pathname)

  useEffect(() => {
    if (pathname !== route.path) navigateStation(route.scene, true)
  }, [pathname, route.path, route.scene])

  return { route, navigate: navigateStation }
}
