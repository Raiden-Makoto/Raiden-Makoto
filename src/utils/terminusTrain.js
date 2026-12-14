import { TERMINUS } from './terminusMovement.js'

export const TERMINUS_TRAIN = {
  length: 2520,
  height: 380,
  roofY: 340,
  floorY: TERMINUS.platformEdgeY,
  interiorDepth: 28,
  boardingDepth: 20,
  doorTop: 44,
  doorWidth: 166,
  doorCenters: [360, 1160, 1960],
  arrivalDelay: 3000,
  requestFadeDuration: 600,
  arrivalDuration: 3600,
  stopPause: 250,
  doorDuration: 900,
  boardingDuration: 1200,
  passengerScale: 0.78,
  departurePause: 250,
  departureDuration: 4200,
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export function terminusTrainPose(elapsed, worldWidth = TERMINUS.width) {
  const train = TERMINUS_TRAIN
  const startX = -train.length - 100
  const stopX = worldWidth - 70 - train.length
  const arrival = clamp((elapsed - train.arrivalDelay) / train.arrivalDuration, 0, 1)
  const doorStart = train.arrivalDelay + train.arrivalDuration + train.stopPause
  const doors = clamp((elapsed - doorStart) / train.doorDuration, 0, 1)
  const phase = elapsed < train.arrivalDelay ? 'waiting'
    : arrival < 1 ? 'arriving'
      : elapsed < doorStart ? 'stopped'
        : doors < 1 ? 'opening' : 'open'
  const blackout = elapsed < train.arrivalDelay
    ? clamp((elapsed - train.arrivalDelay + train.requestFadeDuration) / train.requestFadeDuration, 0, 1)
    : 1 - arrival
  return { x: startX + (stopX - startX) * (1 - (1 - arrival) ** 2.4), doors, phase, blackout }
}

export function terminusTrainDoors(worldWidth = TERMINUS.width) {
  const stopX = worldWidth - 70 - TERMINUS_TRAIN.length
  return TERMINUS_TRAIN.doorCenters.map((center) => center + stopX)
    .filter((x) => x >= TERMINUS_TRAIN.doorWidth / 2 && x <= worldWidth - TERMINUS_TRAIN.doorWidth / 2)
}

export function terminusTrainArrivalPose(elapsed, worldWidth = TERMINUS.width) {
  return {
    ...terminusTrainPose(elapsed + TERMINUS_TRAIN.arrivalDelay, worldWidth),
    blackout: 1 - clamp(elapsed / TERMINUS_TRAIN.arrivalDuration, 0, 1),
  }
}

export function terminusTrainDeparturePose(elapsed, worldWidth = TERMINUS.width, { empty = false } = {}) {
  const train = TERMINUS_TRAIN
  const closed = clamp(elapsed / train.doorDuration, 0, 1)
  const departureStart = train.doorDuration + train.departurePause
  const travel = clamp((elapsed - departureStart) / train.departureDuration, 0, 1)
  const stopX = worldWidth - 70 - train.length
  return {
    x: stopX + (train.length + 190) * travel ** 2,
    doors: 1 - closed,
    blackout: empty ? 0 : travel,
    phase: closed < 1 ? 'closing' : elapsed < departureStart ? 'ready' : travel < 1 ? 'departing' : 'gone',
  }
}

export function nearestTrainDoor(train, x, maxDistance = Infinity) {
  if (!train || train.phase !== 'open' || !train.doors.length) return null
  const door = train.doors.reduce((nearest, candidate) => Math.abs(candidate - x) < Math.abs(nearest - x) ? candidate : nearest, Infinity)
  return Math.abs(door - x) <= maxDistance ? door : null
}

export function canDisembarkTrain(train, boarded) {
  return Boolean(boarded && train?.phase === 'open')
}

export function trainBoardingPose(elapsed) {
  const progress = clamp(elapsed / TERMINUS_TRAIN.boardingDuration, 0, 1)
  const blend = progress * progress * (3 - 2 * progress)
  return {
    y: TERMINUS.floorY + (TERMINUS_TRAIN.floorY - TERMINUS_TRAIN.boardingDepth - TERMINUS.floorY) * blend,
    scale: 1 + (TERMINUS_TRAIN.passengerScale - 1) * blend,
    progress,
    done: progress === 1,
  }
}

export function trainDisembarkingPose(elapsed) {
  const progress = clamp(elapsed / TERMINUS_TRAIN.boardingDuration, 0, 1)
  return {
    ...trainBoardingPose((1 - progress) * TERMINUS_TRAIN.boardingDuration),
    progress,
    done: progress === 1,
  }
}
