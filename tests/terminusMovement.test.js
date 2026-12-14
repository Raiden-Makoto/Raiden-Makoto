import assert from 'node:assert/strict'
import test from 'node:test'
import { TERMINUS, stepTerminusWalk, terminusCamera } from '../src/utils/terminusMovement.js'
import { stationRouteForPath } from '../src/utils/stationRoutes.js'

test('the terminus spawns inside the room, with feet on the floor', () => {
  const { spawn } = stationRouteForPath('/terminus')
  assert.ok(spawn.x > 0 && spawn.x < TERMINUS.width - TERMINUS.wallInset)
  assert.equal(spawn.y, TERMINUS.floorY)
  assert.ok(TERMINUS.wallBottom < TERMINUS.platformEdgeY)
  assert.equal(TERMINUS.platformEdgeY, TERMINUS.warningLineY)
  assert.ok(spawn.y > TERMINUS.warningLineY + TERMINUS.warningLineHeight)
  assert.ok(spawn.y < TERMINUS.height)
  assert.deepEqual(stepTerminusWalk(spawn.x, {}, 0.05), { ...spawn, arrived: false, exited: false })
})

test('walking left returns to the concourse only after leaving the frame', () => {
  assert.equal(stepTerminusWalk(0, {}, 0).exited, false)
  const next = stepTerminusWalk(-TERMINUS.exitMargin + 2, { direction: -1 }, 0.05)
  assert.equal(next.exited, true)
  assert.equal(next.x, -TERMINUS.exitMargin)
})

test('project stations stop walking and tap-to-walk at the left wall without exiting', () => {
  let x = TERMINUS.wallInset + 5
  for (let frame = 0; frame < 120; frame++) {
    const next = stepTerminusWalk(x, { direction: -1, allowLeftExit: false }, 1 / 60)
    assert.equal(next.exited, false)
    assert.ok(next.x >= TERMINUS.wallInset)
    x = next.x
  }
  assert.equal(x, TERMINUS.wallInset)
  const tapped = stepTerminusWalk(x, { target: -1000, allowLeftExit: false }, 0.05)
  assert.equal(tapped.x, TERMINUS.wallInset)
  assert.equal(tapped.arrived, true)
  assert.equal(tapped.exited, false)
  assert.ok(stepTerminusWalk(x, { direction: 1, allowLeftExit: false }, 0.05).x > x)
})

test('the right wall stops the character without triggering an exit', () => {
  const wall = TERMINUS.width - TERMINUS.wallInset
  let x = wall - 2
  for (let frame = 0; frame < 120; frame++) {
    const next = stepTerminusWalk(x, { direction: 1 }, 1 / 60)
    assert.equal(next.exited, false)
    assert.equal(next.y, TERMINUS.floorY)
    x = next.x
  }
  assert.equal(x, wall)
  assert.ok(stepTerminusWalk(x, { direction: -1 }, 1 / 60).x < x)
})

test('tap-to-walk stops at the destination or the wall', () => {
  assert.equal(stepTerminusWalk(499, { target: 500 }, 0.05).x, 500)
  const wall = TERMINUS.width - TERMINUS.wallInset
  const next = stepTerminusWalk(wall - 1, { target: 2000 }, 0.05)
  assert.equal(next.x, wall)
  assert.equal(next.arrived, true)
  assert.equal(next.exited, false)
})

test('movement is independent of frame rate and stops when input is released', () => {
  const travel = (fps) => {
    let x = 400
    for (let frame = 0; frame < fps; frame++) x = stepTerminusWalk(x, { direction: 1 }, 1 / fps).x
    return x
  }
  assert.ok(Math.abs(travel(30) - travel(120)) < 0.001)
  assert.equal(stepTerminusWalk(400, {}, 0.05).x, 400)
})

test('narrow screens pan within the room and wide screens keep a reachable wall', () => {
  assert.equal(terminusCamera(180, 500), 0)
  assert.ok(terminusCamera(800, 500) > 0)
  assert.equal(terminusCamera(TERMINUS.width, 500), TERMINUS.width - 500)
  assert.equal(terminusCamera(180, 2000, 2000), 0)
  const next = stepTerminusWalk(1914, { direction: 1, width: 2000 }, 0.05)
  assert.equal(next.x, 2000 - TERMINUS.wallInset)
  assert.equal(next.exited, false)
})
