import { useEffect, useSyncExternalStore } from 'react'
import { STATION_ROUTES, stationJourneyForRoute, stationRouteForPath } from '../utils/stationRoutes'

const NAVIGATION_EVENT = 'station:navigation'
let navigationSequence = 0

function subscribe(onChange) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(NAVIGATION_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(NAVIGATION_EVENT, onChange)
  }
}

const getLocationKey = () => JSON.stringify([window.location.pathname, window.history.state?.stationNavigationId ?? null])
const getServerLocationKey = () => JSON.stringify(['/home', null])

function navigateStation(sceneOrPath, replace = false, extraState = {}) {
  const route = STATION_ROUTES[sceneOrPath] || (typeof sceneOrPath === 'string' && sceneOrPath.startsWith('/') ? stationRouteForPath(sceneOrPath) : null)
  if (!route || (window.location.pathname === route.path && !extraState.stationJourney)) return
  const destination = route.path + window.location.search + (replace ? window.location.hash : '')
  const state = replace ? { ...window.history.state, ...extraState } : { ...extraState, stationFrom: window.location.pathname }
  state.stationNavigationId = `${Date.now()}-${++navigationSequence}`
  if (replace) window.history.replaceState(state, '', destination)
  else window.history.pushState(state, '', destination)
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
  const locationKey = useSyncExternalStore(subscribe, getLocationKey, getServerLocationKey)
  const [pathname] = JSON.parse(locationKey)
  const historyState = typeof window === 'undefined' ? null : window.history.state
  const route = stationRouteForPath(pathname, historyState?.stationFrom)
  const journey = stationJourneyForRoute(route, historyState)

  useEffect(() => {
    if (pathname !== route.path) navigateStation(route.path, true)
  }, [pathname, route.path])

  return { route, navigate: navigateStation, backToEntrance, journey, locationKey }
}
