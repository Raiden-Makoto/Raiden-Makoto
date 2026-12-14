import assert from 'node:assert/strict'
import test from 'node:test'
import { PROJECT_STATION_ROUTES, STATION_ROUTES, TERMINUS_DESTINATION, journeyStationPath, projectStationPath, stationJourneyForRoute, stationRouteForPath } from '../src/utils/stationRoutes.js'
import { advanceExplorer } from '../src/utils/stationMovement.js'
import { CONCOURSE, stepConcourseWalk } from '../src/utils/concourseMovement.js'

test('direct station URLs select the correct scene', () => {
  assert.equal(stationRouteForPath('/home').scene, 'entrance')
  assert.equal(stationRouteForPath('/concourse').scene, 'concourse')
  assert.equal(stationRouteForPath('/concourse/').scene, 'concourse')
  assert.equal(stationRouteForPath('/terminus').scene, 'terminus')
  assert.equal(stationRouteForPath('/terminus/').scene, 'terminus')
  assert.equal(stationRouteForPath('/platform').path, '/terminus')
  assert.equal(stationRouteForPath('/station').scene, 'station')
  assert.equal(stationRouteForPath('/station/').path, '/station')
})

test('root and unknown URLs resolve to the home entrance', () => {
  assert.equal(stationRouteForPath('/').path, '/home')
  assert.equal(stationRouteForPath('/unknown').path, '/home')
})

test('station destinations stay relative to the current domain', () => {
  for (const route of [...Object.values(STATION_ROUTES), ...PROJECT_STATION_ROUTES]) {
    assert.ok(route.path.startsWith('/'))
    assert.ok(!route.path.startsWith('//'))
    assert.ok(!route.path.includes(':'))
  }
})

test('each project resolves to a unique station URL and station name', () => {
  const paths = PROJECT_STATION_ROUTES.map((route) => route.path)
  assert.equal(new Set(paths).size, paths.length)
  assert.ok(paths.includes('/station/hikarilm'))
  for (const route of PROJECT_STATION_ROUTES) {
    assert.equal(projectStationPath(route.project), route.path)
    assert.equal(stationRouteForPath(route.path), route)
    assert.equal(stationRouteForPath(`${route.path}/`), route)
    assert.equal(route.scene, 'station')
    assert.equal(route.stationName, `${route.project.title} Station`)
    assert.deepEqual(route.spawn, STATION_ROUTES.terminus.spawn)
  }
})

test('an arriving journey keeps the passenger attached only to its matching project station', () => {
  const route = PROJECT_STATION_ROUTES[0]
  const passenger = { doorCenter: 1160, height: 222.3, feetY: 306 }
  const state = { stationJourney: { destination: route.project.title, direction: -1, passenger } }
  assert.equal(stationJourneyForRoute(route, state), state.stationJourney)
  assert.equal(stationJourneyForRoute(route, state).passenger, passenger)
  assert.equal(stationJourneyForRoute(route, state).direction, -1)
  assert.equal(stationJourneyForRoute(PROJECT_STATION_ROUTES[1], state), null)
  assert.equal(stationJourneyForRoute(STATION_ROUTES.terminus, state), null)
  assert.equal(stationJourneyForRoute(STATION_ROUTES.station, state), null)
  assert.equal(stationJourneyForRoute(route, null), null)
})

test('concourse respawns on the left of the lower floor', () => {
  const route = stationRouteForPath('/concourse')
  assert.ok(route.spawn.x > 70 && route.spawn.x < CONCOURSE.stairStart.x)
  assert.equal(route.spawn.y, CONCOURSE.floorY)
  assert.equal(stepConcourseWalk(route.spawn.x, {}, 0).x, route.spawn.x)
})

test('End Ride journeys arrive aboard at the terminus and cannot attach to a project station', () => {
  const journey = { destination: TERMINUS_DESTINATION, direction: -1, passenger: { doorCenter: 460, height: 222.3, feetY: 306 } }
  assert.equal(journeyStationPath(journey), '/terminus')
  assert.equal(stationJourneyForRoute(STATION_ROUTES.terminus, { stationJourney: journey }), journey)
  for (const route of PROJECT_STATION_ROUTES) {
    assert.equal(stationJourneyForRoute(route, { stationJourney: journey }), null)
    assert.equal(journeyStationPath({ destination: route.project.title }), route.path)
  }
  assert.equal(stationJourneyForRoute(STATION_ROUTES.concourse, { stationJourney: journey }), null)
})

test('walking from the home spawn reaches the entrance transition', () => {
  const route = stationRouteForPath('/home')
  let position = { ...route.spawn }
  let entered = false
  for (let frame = 0; frame < 180; frame++) {
    const next = advanceExplorer(position, { direction: { x: 0, depth: 1 }, scene: route.scene }, 1 / 60)
    position = next.position
    if (next.entered) { entered = true; break }
  }
  assert.equal(entered, true)
})

test('returning from the terminus respawns on the upper concourse landing', () => {
  const route = stationRouteForPath('/concourse', '/terminus')
  assert.ok(route.spawn.x > CONCOURSE.stairEnd.x && route.spawn.x < CONCOURSE.width)
  assert.equal(route.spawn.y, CONCOURSE.stairEnd.y)
  assert.equal(stepConcourseWalk(route.spawn.x, { direction: -1 }, 0.05).exited, false)
})
