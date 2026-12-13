import assert from 'node:assert/strict'
import test from 'node:test'
import { STATION_ROUTES, stationRouteForPath } from '../src/utils/stationRoutes.js'
import { advanceExplorer } from '../src/utils/stationMovement.js'

test('direct home and concourse URLs select the correct scene', () => {
  assert.equal(stationRouteForPath('/home').scene, 'entrance')
  assert.equal(stationRouteForPath('/concourse').scene, 'concourse')
  assert.equal(stationRouteForPath('/concourse/').scene, 'concourse')
})

test('root and unknown URLs resolve to the home entrance', () => {
  assert.equal(stationRouteForPath('/').path, '/home')
  assert.equal(stationRouteForPath('/unknown').path, '/home')
})

test('station destinations stay relative to the current domain', () => {
  for (const route of Object.values(STATION_ROUTES)) {
    assert.ok(route.path.startsWith('/'))
    assert.ok(!route.path.startsWith('//'))
    assert.ok(!route.path.includes(':'))
  }
})

test('concourse respawn is inside the scene and cannot retrigger entrance travel', () => {
  const route = stationRouteForPath('/concourse')
  assert.equal(route.spawn.x, 0)
  assert.ok(route.spawn.depth > 0 && route.spawn.depth < 0.9)
  const next = advanceExplorer({ ...route.spawn }, { scene: route.scene }, 0)
  assert.equal(next.entered, false)
  assert.deepEqual(next.position, route.spawn)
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
