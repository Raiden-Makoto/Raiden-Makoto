export const CONCOURSE = {
  width: 2780,
  height: 1440,
  floorY: 1320,
  walkSpeed: 230,
  exitMargin: 80,
  stairCount: 50,
  railingHeight: 58,
  stairStart: { x: 1240, y: 1320 },
  stairEnd: { x: 2540, y: 620 },
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export function stepConcourseWalk(x, { direction = 0, target = null }, elapsed) {
  const min = -CONCOURSE.exitMargin
  const max = CONCOURSE.width + CONCOURSE.exitMargin
  const destination = target === null ? null : clamp(target, min, max)
  const heading = direction || (destination === null ? 0 : Math.sign(destination - x))
  let distance = CONCOURSE.walkSpeed * clamp(elapsed, 0, 0.05)
  if (!direction && destination !== null) distance = Math.min(distance, Math.abs(destination - x))
  const nextX = clamp(x + heading * distance, min, max)
  const exitDirection = nextX <= min ? 'left' : nextX >= max ? 'right' : null
  return {
    x: nextX,
    y: concourseWalkY(nextX),
    arrived: destination !== null && nextX === destination,
    exited: exitDirection !== null,
    exitDirection,
  }
}

export function stairsPoint(progress) {
  const t = clamp(progress, 0, 1)
  const x = CONCOURSE.stairStart.x + (CONCOURSE.stairEnd.x - CONCOURSE.stairStart.x) * t
  return { x, y: concourseWalkY(x) }
}

export function concourseWalkY(x) {
  const { stairStart, stairEnd } = CONCOURSE
  const progress = clamp((x - stairStart.x) / (stairEnd.x - stairStart.x), 0, 1)
  return stairStart.y + (stairEnd.y - stairStart.y) * progress
}

export function concourseFloorY(x) {
  const { stairStart, stairEnd, stairCount } = CONCOURSE
  const progress = clamp((x - stairStart.x) / (stairEnd.x - stairStart.x), 0, 1)
  const step = Math.floor(progress * stairCount + 0.000001)
  return stairStart.y - step * (stairStart.y - stairEnd.y) / stairCount
}

export function stairRailingPost(progress) {
  const point = stairsPoint(progress)
  return {
    x: point.x,
    top: point.y - CONCOURSE.railingHeight,
    bottom: concourseFloorY(point.x) - 3,
  }
}

export function concourseCamera(position, viewportWidth, viewportHeight) {
  return {
    x: clamp(position.x - viewportWidth * 0.4, 0, Math.max(0, CONCOURSE.width - viewportWidth)),
    y: clamp(position.y - viewportHeight * 0.9, 0, Math.max(0, CONCOURSE.height - viewportHeight)),
  }
}
