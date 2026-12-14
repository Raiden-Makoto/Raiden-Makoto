export const TERMINUS = {
  width: 1704,
  height: 780,
  wallBottom: 600,
  platformEdgeY: 666,
  warningLineY: 666,
  warningLineHeight: 14,
  floorY: 730,
  walkSpeed: 230,
  exitMargin: 80,
  wallInset: 85,
  spawn: { x: 180, y: 730 },
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export function stepTerminusWalk(x, { direction = 0, target = null, width = TERMINUS.width, allowLeftExit = true }, elapsed) {
  const min = allowLeftExit ? -TERMINUS.exitMargin : TERMINUS.wallInset
  const max = width - TERMINUS.wallInset
  const destination = target === null ? null : clamp(target, min, max)
  const heading = direction || (destination === null ? 0 : Math.sign(destination - x))
  let distance = TERMINUS.walkSpeed * clamp(elapsed, 0, 0.05)
  if (!direction && destination !== null) distance = Math.min(distance, Math.abs(destination - x))
  const nextX = clamp(x + heading * distance, min, max)
  return {
    x: nextX,
    y: TERMINUS.floorY,
    arrived: destination !== null && nextX === destination,
    exited: allowLeftExit && nextX <= min,
  }
}

export function terminusCamera(x, viewportWidth, worldWidth = TERMINUS.width) {
  return clamp(x - viewportWidth * 0.4, 0, Math.max(0, worldWidth - viewportWidth))
}
