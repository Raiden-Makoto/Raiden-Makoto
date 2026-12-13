import assert from 'node:assert/strict'
import test from 'node:test'
import { CONCOURSE, concourseCamera, concourseFloorY, concourseWalkY, stairRailingPost, stairsPoint, stepConcourseWalk } from '../src/utils/concourseMovement.js'

test('walking stays within the two off-screen exit boundaries', () => {
  assert.equal(stepConcourseWalk(-CONCOURSE.exitMargin, { direction: -1 }, 0.05).x, -CONCOURSE.exitMargin)
  const exitX = CONCOURSE.width + CONCOURSE.exitMargin
  assert.equal(stepConcourseWalk(exitX, { direction: 1 }, 0.05).x, exitX)
})

test('click-to-walk stops at its destination without overshooting', () => {
  const target = CONCOURSE.stairStart.x + 200
  const next = stepConcourseWalk(target - 2, { target }, 0.05)
  assert.equal(next.x, target)
  assert.equal(next.y, concourseWalkY(target))
  assert.equal(next.arrived, true)
})

test('the camera stays still at entry and pans right with the player', () => {
  const start = concourseCamera({ x: 150, y: CONCOURSE.floorY }, 1200, 760)
  const later = concourseCamera({ x: 1000, y: CONCOURSE.floorY }, 1200, 760)
  assert.equal(start.x, 0)
  assert.ok(later.x > start.x)
  assert.equal(start.y, later.y)
})

test('stairs meet both landings and keep feet level on each tread', () => {
  assert.deepEqual(stairsPoint(0), CONCOURSE.stairStart)
  assert.deepEqual(stairsPoint(1), CONCOURSE.stairEnd)
  const run = (CONCOURSE.stairEnd.x - CONCOURSE.stairStart.x) / CONCOURSE.stairCount
  const rise = (CONCOURSE.stairStart.y - CONCOURSE.stairEnd.y) / CONCOURSE.stairCount
  assert.equal(concourseFloorY(CONCOURSE.stairStart.x + run * 0.1), CONCOURSE.floorY)
  assert.equal(concourseFloorY(CONCOURSE.stairStart.x + run * 0.9), CONCOURSE.floorY)
  assert.equal(concourseFloorY(CONCOURSE.stairStart.x + run), CONCOURSE.floorY - rise)
})

test('climbing is continuous across risers in either direction', () => {
  const run = (CONCOURSE.stairEnd.x - CONCOURSE.stairStart.x) / CONCOURSE.stairCount
  const edge = CONCOURSE.stairStart.x + run
  const up = stepConcourseWalk(edge - 0.5, { direction: 1 }, 0.05)
  const down = stepConcourseWalk(edge + 0.5, { direction: -1 }, 0.05)
  assert.ok(up.y < concourseWalkY(edge - 0.5))
  assert.ok(down.y > concourseWalkY(edge + 0.5))
  assert.ok(Math.abs(concourseWalkY(edge + 0.001) - concourseWalkY(edge - 0.001)) < 0.01)
})

test('railing posts end at the stair surface and meet the lowered handrail', () => {
  assert.ok(CONCOURSE.railingHeight < 70)
  for (let index = 0; index <= 14; index++) {
    const post = stairRailingPost(index / 14)
    assert.ok(post.bottom <= concourseFloorY(post.x))
    assert.ok(post.bottom > post.top)
    assert.equal(post.top, concourseWalkY(post.x) - CONCOURSE.railingHeight)
  }
})

test('releasing movement on the stairs stops without automatic travel', () => {
  const position = stairsPoint(0.5)
  assert.deepEqual(stepConcourseWalk(position.x, {}, 0.05), { ...position, arrived: false, exited: false, exitDirection: null })
})

test('the exit triggers only after the character walks fully beyond the right edge', () => {
  assert.equal(stepConcourseWalk(CONCOURSE.width - 20, {}, 0).exited, false)
  assert.equal(stepConcourseWalk(CONCOURSE.width, {}, 0).exited, false)
  const exitX = CONCOURSE.width + CONCOURSE.exitMargin
  const next = stepConcourseWalk(exitX - 2, { direction: 1 }, 0.05)
  assert.equal(next.exited, true)
  assert.equal(next.exitDirection, 'right')
  assert.equal(next.y, CONCOURSE.stairEnd.y)
})

test('walking fully off the left edge triggers the entrance return', () => {
  assert.equal(stepConcourseWalk(0, {}, 0).exited, false)
  const next = stepConcourseWalk(-CONCOURSE.exitMargin + 2, { direction: -1 }, 0.05)
  assert.equal(next.exited, true)
  assert.equal(next.exitDirection, 'left')
  assert.equal(next.y, CONCOURSE.floorY)
})

test('walking uphill then reversing returns to the lower floor', () => {
  let position = { x: 1100, y: CONCOURSE.floorY }
  for (let frame = 0; frame < 200; frame++) position = stepConcourseWalk(position.x, { direction: 1 }, 1 / 60)
  assert.ok(position.y < CONCOURSE.floorY)
  for (let frame = 0; frame < 200; frame++) position = stepConcourseWalk(position.x, { direction: -1 }, 1 / 60)
  assert.ok(Math.abs(position.x - 1100) < 0.001)
  assert.equal(position.y, CONCOURSE.floorY)
})

test('walking speed is frame-rate independent', () => {
  const travel = (fps) => {
    let x = CONCOURSE.stairStart.x + 100
    for (let frame = 0; frame < fps; frame++) x = stepConcourseWalk(x, { direction: 1 }, 1 / fps).x
    return x
  }
  assert.ok(Math.abs(travel(30) - travel(120)) < 0.001)
})

test('the camera follows the stairs upward and downward within the world bounds', () => {
  const lower = concourseCamera(stairsPoint(0), 1200, 760)
  const upper = concourseCamera(stairsPoint(1), 1200, 760)
  assert.ok(upper.y < lower.y)
  assert.ok(upper.x > lower.x)
  assert.ok(upper.x + 1200 <= CONCOURSE.width)
  assert.ok(upper.y >= 0)
})
