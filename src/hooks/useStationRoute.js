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

function navigateStation(sceneOrPath, replace = false) {
  const route = STATION_ROUTES[sceneOrPath] || (typeof sceneOrPath === 'string' && sceneOrPath.startsWith('/') ? stationRouteForPath(sceneOrPath) : null)
  if (!route || window.location.pathname === route.path) return
  const destination = route.path + window.location.search + (replace ? window.location.hash : '')
  if (replace) window.history.replaceState(window.history.state, '', destination)
  else window.history.pushState({ stationFrom: window.location.pathname }, '', destination)
  window.dispatchEvent(new Event(NAVIGATION_EVENT))
  window.scrollTo(0, 0)
}

function backToEntrance() {
  if (window.history.state?.stationFrom === STATION_ROUTES.entrance.path) {
    window.history.back()
  } else {
    // Direct /concourse visits still return to this site's entrance.
    navigateStation('entrance', true)
  }
}

export default function useStationRoute() {
  const pathname = useSyncExternalStore(subscribe, getPathname, getServerPathname)
  const route = stationRouteForPath(pathname, typeof window === 'undefined' ? null : window.history.state?.stationFrom)

  useEffect(() => {
    if (pathname !== route.path) navigateStation(route.path, true)
  }, [pathname, route.path])

  return { route, navigate: navigateStation, backToEntrance }
}
