import assert from 'node:assert/strict'
import test from 'node:test'
import { TERMINUS } from '../src/utils/terminusMovement.js'
import { TERMINUS_TRAIN as TRAIN, nearestTrainDoor, terminusTrainDeparturePose, terminusTrainDoors, terminusTrainPose, trainBoardingPose } from '../src/utils/terminusTrain.js'

test('the train stays fully off-screen for three seconds', () => {
  for (const elapsed of [0, 1000, 2999]) {
    const pose = terminusTrainPose(elapsed)
    assert.equal(pose.phase, 'waiting')
    assert.ok(pose.x + TRAIN.length < 0)
    assert.equal(pose.doors, 0)
  }
  assert.equal(terminusTrainPose(3000).phase, 'arriving')
})

test('the train travels left to right, decelerates, and stops before the end wall', () => {
  let previous = terminusTrainPose(3000).x
  for (let elapsed = 3100; elapsed <= 6600; elapsed += 100) {
    const pose = terminusTrainPose(elapsed)
    assert.ok(pose.x >= previous)
    assert.equal(pose.doors, 0)
    previous = pose.x
  }
  const firstDistance = terminusTrainPose(3300).x - terminusTrainPose(3000).x
  const lastDistance = terminusTrainPose(6600).x - terminusTrainPose(6300).x
  assert.ok(firstDistance > lastDistance)
  assert.equal(previous + TRAIN.length, TERMINUS.width - 70)
  assert.equal(terminusTrainPose(12000).x, previous)
})

test('doors wait until the train stops, then slide open completely', () => {
  const stop = TRAIN.arrivalDelay + TRAIN.arrivalDuration
  const opening = stop + TRAIN.stopPause
  assert.equal(terminusTrainPose(stop).phase, 'stopped')
  assert.equal(terminusTrainPose(opening - 1).doors, 0)
  assert.equal(terminusTrainPose(opening + TRAIN.doorDuration / 2).doors, 0.5)
  const ready = terminusTrainPose(opening + TRAIN.doorDuration)
  assert.equal(ready.phase, 'open')
  assert.equal(ready.doors, 1)
})

test('the train floor and doorway thresholds line up with the platform edge', () => {
  assert.equal(TRAIN.floorY, TERMINUS.platformEdgeY)
  assert.ok(TRAIN.roofY < TRAIN.floorY)
  assert.ok(TRAIN.roofY + TRAIN.height > TERMINUS.platformEdgeY)
  for (const width of [TERMINUS.width, 2200]) {
    const doors = terminusTrainDoors(width)
    assert.ok(doors.length >= 2)
    for (const door of doors) {
      assert.ok(door - TRAIN.doorWidth / 2 >= 0)
      assert.ok(door + TRAIN.doorWidth / 2 <= width)
    }
  }
})

test('boarding is possible only at a fully open door within reach', () => {
  const doors = terminusTrainDoors()
  for (const phase of ['waiting', 'arriving', 'stopped', 'opening', 'chiming', 'closing', 'ready', 'departing', 'gone']) {
    assert.equal(nearestTrainDoor({ phase, doors }, doors[0], 110), null)
  }
  assert.equal(nearestTrainDoor(null, 180), null)
  assert.equal(nearestTrainDoor({ phase: 'open', doors: [] }, 180), null)
  assert.equal(nearestTrainDoor({ phase: 'open', doors }, doors[0] + 100, 110), doors[0])
  assert.equal(nearestTrainDoor({ phase: 'open', doors }, doors[0] + 120, 110), null)
})

test('departure closes the sliding doors while the train stays stopped', () => {
  const stopX = TERMINUS.width - 70 - TRAIN.length
  const initial = terminusTrainDeparturePose(0)
  assert.equal(initial.phase, 'closing')
  assert.equal(initial.doors, 1)
  assert.equal(initial.x, stopX)
  const halfway = terminusTrainDeparturePose(TRAIN.doorDuration / 2)
  assert.equal(halfway.doors, 0.5)
  assert.equal(halfway.x, stopX)
  const closed = terminusTrainDeparturePose(TRAIN.doorDuration)
  assert.equal(closed.phase, 'ready')
  assert.equal(closed.doors, 0)
  assert.equal(closed.x, stopX)
})

test('the train drives right only after the doors close and leaves the station completely', () => {
  const departureStart = TRAIN.doorDuration + TRAIN.departurePause
  const before = terminusTrainDeparturePose(departureStart - 1)
  assert.equal(before.phase, 'ready')
  let previous = before.x
  for (let elapsed = departureStart + 100; elapsed < departureStart + TRAIN.departureDuration; elapsed += 100) {
    const pose = terminusTrainDeparturePose(elapsed)
    assert.equal(pose.phase, 'departing')
    assert.equal(pose.doors, 0)
    assert.ok(pose.x > previous)
    previous = pose.x
  }
  const gone = terminusTrainDeparturePose(departureStart + TRAIN.departureDuration)
  assert.equal(gone.phase, 'gone')
  assert.equal(gone.doors, 0)
  assert.ok(gone.x > TERMINUS.width)
})

test('boarding moves farther into the carriage while shrinking continuously with depth', () => {
  assert.deepEqual(trainBoardingPose(0), { y: TERMINUS.floorY, scale: 1, progress: 0, done: false })
  const halfway = trainBoardingPose(TRAIN.boardingDuration / 2)
  assert.ok(halfway.y < TERMINUS.floorY && halfway.y > TRAIN.floorY)
  assert.ok(halfway.scale < 1 && halfway.scale > TRAIN.passengerScale)
  const final = trainBoardingPose(TRAIN.boardingDuration + 1000)
  assert.equal(final.y, TRAIN.floorY - TRAIN.boardingDepth)
  assert.ok(final.y < TRAIN.floorY)
  assert.ok(final.y > TRAIN.floorY - TRAIN.interiorDepth)
  assert.equal(final.scale, TRAIN.passengerScale)
  assert.equal(final.done, true)
  let previous = trainBoardingPose(0)
  for (let elapsed = 20; elapsed <= TRAIN.boardingDuration; elapsed += 20) {
    const pose = trainBoardingPose(elapsed)
    assert.ok(pose.y < previous.y)
    assert.ok(pose.scale < previous.scale)
    previous = pose
  }
})
