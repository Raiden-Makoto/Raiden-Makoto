import assert from 'node:assert/strict'
import test from 'node:test'
import { WALK_SPEED, advanceExplorer, projectExplorer, unprojectExplorer } from '../src/utils/stationMovement.js'

test('forward input walks into the screen without moving sideways', () => {
  const start = { x: 0, depth: 0 }
  const { position } = advanceExplorer(start, { direction: { x: 0, depth: 1 } }, 0.05)
  assert.equal(position.x, 0)
  assert.ok(position.depth > 0)
  assert.ok(projectExplorer(position, 'entrance').y < projectExplorer(start, 'entrance').y)
})

test('walking is independent of frame rate', () => {
  for (const fps of [30, 60, 120]) {
    let position = { x: 0, depth: 0 }
    for (let frame = 0; frame < fps; frame++) position = advanceExplorer(position, { direction: { x: 0, depth: 1 } }, 1 / fps).position
    assert.ok(Math.abs(position.depth - WALK_SPEED) < 0.0001)
  }
})

test('the scene changes only after walking through the entrance', () => {
  assert.equal(advanceExplorer({ x: 0, depth: 0.6 }, {}, 0).entered, false)
  assert.equal(advanceExplorer({ x: 0, depth: 0.895 }, { direction: { x: 0, depth: 1 } }, 0.05).entered, true)
})

test('the character cannot enter through the facade beside the doors', () => {
  const result = advanceExplorer({ x: 0.6, depth: 0.775 }, { direction: { x: 0, depth: 1 } }, 0.05)
  assert.equal(result.position.depth, 0.78)
  assert.equal(result.entered, false)
})

test('click-to-walk stops exactly at its destination', () => {
  const target = { x: 0.003, depth: 0.004 }
  const result = advanceExplorer({ x: 0, depth: 0 }, { target }, 0.05)
  assert.deepEqual(result.position, target)
  assert.equal(result.arrived, true)
})

test('scene projection and pointer coordinates agree in both views', () => {
  for (const scene of ['entrance', 'concourse']) {
    const position = { x: -0.42, depth: 0.65 }
    const screen = projectExplorer(position, scene)
    const result = unprojectExplorer(screen.x, screen.y, scene)
    assert.ok(Math.abs(result.x - position.x) < 0.0001)
    assert.ok(Math.abs(result.depth - position.depth) < 0.0001)
  }
})

test('returning from a background tab cannot teleport the player', () => {
  const result = advanceExplorer({ x: 0, depth: 0 }, { direction: { x: 0, depth: 1 } }, 10)
  assert.ok(result.position.depth <= WALK_SPEED * 0.05)
})
