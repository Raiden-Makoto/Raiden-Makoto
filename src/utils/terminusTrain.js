import { TERMINUS } from './terminusMovement.js'

export const TERMINUS_TRAIN = {
  length: 1720,
  height: 380,
  roofY: 340,
  floorY: TERMINUS.platformEdgeY,
  interiorDepth: 28,
  boardingDepth: 20,
  doorTop: 44,
  doorWidth: 166,
  doorCenters: [460, 1260],
  arrivalDelay: 3000,
  arrivalDuration: 3600,
  stopPause: 250,
  doorDuration: 900,
  boardingDuration: 1200,
  passengerScale: 0.78,
  departurePause: 250,
  departureDuration: 4200,
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export function randomTrainCarNumber(random = Math.random) {
  return Math.min(9791, 9701 + Math.floor(random() * (9791 - 9701 + 1)))
}

export const TRAIN_SIGN_INTERVAL_MS = 2000
export const TRAIN_SIGN_FONT_SIZE = 14
export const TRAIN_SIGN_MAX_DESTINATION_LENGTH = 20

export function formatTrainSignDestination(destination, maxLength = TRAIN_SIGN_MAX_DESTINATION_LENGTH) {
  const trimmed = (destination || '').trim()
  if (trimmed.length <= maxLength) return trimmed
  const words = trimmed.split(/\s+/)
  if (words.length > 1) {
    const shortened = words[0].length < 4 && words[0].length + 1 + words[1].length <= maxLength
      ? `${words[0]} ${words[1]}`
      : words[0]
    if (shortened.length <= maxLength) return shortened
  }
  return `${trimmed.slice(0, maxLength - 1).trimEnd()}…`
}

export function isTrainSignLastStop(arrivalMode, phase) {
  return Boolean(arrivalMode && phase !== 'arriving' && phase !== 'waiting')
}

export function trainDestinationSignText(destination, showDestination = false, lastStop = false) {
  if (lastStop) return 'Last Stop'
  const label = formatTrainSignDestination(destination)
  return showDestination && label ? `to ${label}` : 'Project Line'
}

export function returnTrainDirections(lastDepartureDirection = -1) {
  const lastDeparture = lastDepartureDirection === 1 ? 1 : -1
  return { arrivalDirection: -lastDeparture, direction: -1 }
}

export function terminusTrainStopX(worldWidth = TERMINUS.width, direction = 1) {
  return direction === -1 ? 70 : worldWidth - 70 - TERMINUS_TRAIN.length
}

export function terminusTrainPose(elapsed, worldWidth = TERMINUS.width, { direction = 1 } = {}) {
  const train = TERMINUS_TRAIN
  const startX = direction === -1 ? worldWidth + 100 : -train.length - 100
  const stopX = terminusTrainStopX(worldWidth, direction)
  const arrival = clamp((elapsed - train.arrivalDelay) / train.arrivalDuration, 0, 1)
  const doorStart = train.arrivalDelay + train.arrivalDuration + train.stopPause
  const doors = clamp((elapsed - doorStart) / train.doorDuration, 0, 1)
  const phase = elapsed < train.arrivalDelay ? 'waiting'
    : arrival < 1 ? 'arriving'
      : elapsed < doorStart ? 'stopped'
        : doors < 1 ? 'opening' : 'open'
  return { x: startX + (stopX - startX) * (1 - (1 - arrival) ** 2.4), doors, phase, blackout: 0 }
}

export function terminusTrainDoors(worldWidth = TERMINUS.width, direction = 1) {
  const stopX = terminusTrainStopX(worldWidth, direction)
  return TERMINUS_TRAIN.doorCenters.map((center) => center + stopX)
    .filter((x) => x >= TERMINUS_TRAIN.doorWidth / 2 && x <= worldWidth - TERMINUS_TRAIN.doorWidth / 2)
}

export function terminusTrainArrivalPose(elapsed, worldWidth = TERMINUS.width, { direction = 1 } = {}) {
  return {
    ...terminusTrainPose(elapsed + TERMINUS_TRAIN.arrivalDelay, worldWidth, { direction }),
    blackout: 1 - clamp(elapsed / TERMINUS_TRAIN.arrivalDuration, 0, 1),
  }
}

export function terminusTrainDeparturePose(elapsed, worldWidth = TERMINUS.width, { empty = false, direction = 1, stopDirection = direction } = {}) {
  const train = TERMINUS_TRAIN
  const closed = clamp(elapsed / train.doorDuration, 0, 1)
  const departureStart = train.doorDuration + train.departurePause
  const travel = clamp((elapsed - departureStart) / train.departureDuration, 0, 1)
  const stopX = terminusTrainStopX(worldWidth, stopDirection)
  const distance = direction === -1 ? stopX + train.length + 120 : worldWidth + 120 - stopX
  return {
    x: stopX + direction * distance * travel ** 2,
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
