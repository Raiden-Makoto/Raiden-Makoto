import assert from 'node:assert/strict'
import test from 'node:test'
import { TERMINUS } from '../src/utils/terminusMovement.js'
import { TERMINUS_TRAIN as TRAIN, canDisembarkTrain, nearestTrainDoor, terminusTrainArrivalPose, terminusTrainDeparturePose, terminusTrainDoors, terminusTrainPose, trainBoardingPose, trainDisembarkingPose } from '../src/utils/terminusTrain.js'

test('the train stays fully off-screen for three seconds', () => {
  for (const elapsed of [0, 1000, 2999]) {
    const pose = terminusTrainPose(elapsed)
    assert.equal(pose.phase, 'waiting')
    assert.ok(pose.x + TRAIN.length < 0)
    assert.equal(pose.doors, 0)
  }
  assert.equal(terminusTrainPose(3000).phase, 'arriving')
})

test('a requested train at the terminus fades out before entry and fades in as it arrives', () => {
  assert.equal(terminusTrainPose(0).blackout, 0)
  const fadeStart = TRAIN.arrivalDelay - TRAIN.requestFadeDuration
  assert.equal(terminusTrainPose(fadeStart).blackout, 0)
  assert.equal(terminusTrainPose(fadeStart + TRAIN.requestFadeDuration / 2).blackout, 0.5)
  assert.equal(terminusTrainPose(TRAIN.arrivalDelay).blackout, 1)
  assert.equal(terminusTrainPose(TRAIN.arrivalDelay + TRAIN.arrivalDuration / 2).blackout, 0.5)
  const stopped = terminusTrainPose(TRAIN.arrivalDelay + TRAIN.arrivalDuration)
  assert.equal(stopped.phase, 'stopped')
  assert.equal(stopped.blackout, 0)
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
  assert.equal(initial.blackout, 0)
  const halfway = terminusTrainDeparturePose(TRAIN.doorDuration / 2)
  assert.equal(halfway.doors, 0.5)
  assert.equal(halfway.x, stopX)
  const closed = terminusTrainDeparturePose(TRAIN.doorDuration)
  assert.equal(closed.phase, 'ready')
  assert.equal(closed.doors, 0)
  assert.equal(closed.x, stopX)
  assert.equal(closed.blackout, 0)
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
  assert.equal(gone.blackout, 1)
  assert.ok(gone.x > TERMINUS.width)
})

test('the station fades to black during departure and reverses that fade on arrival', () => {
  const departureStart = TRAIN.doorDuration + TRAIN.departurePause
  const departing = terminusTrainDeparturePose(departureStart + TRAIN.departureDuration / 2)
  assert.equal(departing.blackout, 0.5)
  const incoming = terminusTrainArrivalPose(0)
  assert.equal(incoming.phase, 'arriving')
  assert.equal(incoming.blackout, 1)
  assert.ok(incoming.x + TRAIN.length < 0)
  const halfway = terminusTrainArrivalPose(TRAIN.arrivalDuration / 2)
  assert.equal(halfway.blackout, 0.5)
  assert.ok(halfway.x > incoming.x)
  assert.equal(halfway.doors, 0)
  const stopped = terminusTrainArrivalPose(TRAIN.arrivalDuration)
  assert.equal(stopped.phase, 'stopped')
  assert.equal(stopped.blackout, 0)
})

test('the destination arrival opens its doors and remains stopped indefinitely', () => {
  const readyAt = TRAIN.arrivalDuration + TRAIN.stopPause + TRAIN.doorDuration
  const ready = terminusTrainArrivalPose(readyAt)
  assert.equal(ready.phase, 'open')
  assert.equal(ready.doors, 1)
  assert.equal(ready.blackout, 0)
  assert.deepEqual(terminusTrainArrivalPose(readyAt + 60000), ready)
})

test('the passenger can get off only when aboard and the doors are fully open', () => {
  assert.equal(canDisembarkTrain(null, true), false)
  assert.equal(canDisembarkTrain({ phase: 'open' }, false), false)
  for (const phase of ['waiting', 'arriving', 'stopped', 'opening', 'chiming', 'closing', 'ready', 'departing', 'gone']) {
    assert.equal(canDisembarkTrain({ phase }, true), false)
  }
  assert.equal(canDisembarkTrain({ phase: 'open' }, true), true)
})

test('getting off grows the passenger smoothly from the interior to the platform', () => {
  const initial = trainDisembarkingPose(0)
  assert.equal(initial.y, TRAIN.floorY - TRAIN.boardingDepth)
  assert.equal(initial.scale, TRAIN.passengerScale)
  assert.equal(initial.done, false)
  let previous = initial
  for (let elapsed = 20; elapsed < TRAIN.boardingDuration; elapsed += 20) {
    const pose = trainDisembarkingPose(elapsed)
    assert.ok(pose.y > previous.y)
    assert.ok(pose.scale > previous.scale)
    assert.equal(pose.done, false)
    previous = pose
  }
  const final = trainDisembarkingPose(TRAIN.boardingDuration + 100)
  assert.equal(final.y, TERMINUS.floorY)
  assert.equal(final.scale, 1)
  assert.equal(final.done, true)
})

test('an empty train departs without blacking out the station left behind', () => {
  const end = TRAIN.doorDuration + TRAIN.departurePause + TRAIN.departureDuration
  for (const elapsed of [0, TRAIN.doorDuration, end / 2, end]) {
    const empty = terminusTrainDeparturePose(elapsed, TERMINUS.width, { empty: true })
    const occupied = terminusTrainDeparturePose(elapsed)
    assert.equal(empty.x, occupied.x)
    assert.equal(empty.doors, occupied.doors)
    assert.equal(empty.phase, occupied.phase)
    assert.equal(empty.blackout, 0)
  }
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
