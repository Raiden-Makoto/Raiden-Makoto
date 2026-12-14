export const WALK_SPEED = 0.38

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export function advanceExplorer(position, { direction = { x: 0, depth: 0 }, target = null }, elapsed) {
  const destination = target && { x: clamp(target.x, -0.95, 0.95), depth: clamp(target.depth, 0, 0.96) }
  const vector = destination
    ? { x: destination.x - position.x, depth: destination.depth - position.depth }
    : direction
  const length = Math.hypot(vector.x, vector.depth)
  const step = WALK_SPEED * clamp(elapsed, 0, 0.05)
  const amount = length === 0 ? 0 : (destination ? Math.min(step, length) : step) / length
  let x = clamp(position.x + vector.x * amount, -0.95, 0.95)
  let depth = clamp(position.depth + vector.depth * amount, 0, 0.96)

  // The facade is solid everywhere except the central doorway.
  if (depth > 0.78 && Math.abs(x) > 0.22) {
    if (position.depth > 0.78) x = clamp(x, -0.22, 0.22)
    else depth = 0.78
  }

  return {
    position: { x, depth },
    entered: depth >= 0.9 && Math.abs(x) <= 0.22,
    arrived: Boolean(destination && Math.hypot(x - destination.x, depth - destination.depth) < 0.0001),
  }
}

export function projectExplorer(position) {
  return {
    x: 600 + position.x * (420 - position.depth * 100),
    y: 690 - position.depth * 110,
    scale: 1.15 - position.depth * 0.4,
  }
}

export function unprojectExplorer(x, y) {
  const depth = clamp((690 - y) / 110, 0, 0.96)
  return {
    x: clamp((x - 600) / (420 - depth * 100), -0.95, 0.95),
    depth,
  }
}

