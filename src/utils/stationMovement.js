export const WALK_SPEED = 0.38
export const ENTRANCE_POSITION = { x: 0, depth: 0 }

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export function advanceExplorer(position, { direction = { x: 0, depth: 0 }, target = null, scene = 'entrance' }, elapsed) {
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
  if (scene === 'entrance' && depth > 0.78 && Math.abs(x) > 0.22) {
    if (position.depth > 0.78) x = clamp(x, -0.22, 0.22)
    else depth = 0.78
  }

  return {
    position: { x, depth },
    entered: scene === 'entrance' && depth >= 0.9 && Math.abs(x) <= 0.22,
    arrived: Boolean(destination && Math.hypot(x - destination.x, depth - destination.depth) < 0.0001),
  }
}

export function projectExplorer(position, scene = 'concourse') {
  const entrance = scene === 'entrance'
  return {
    x: 600 + position.x * ((entrance ? 420 : 460) - position.depth * (entrance ? 100 : 180)),
    y: 690 - position.depth * (entrance ? 110 : 360),
    scale: 1.15 - position.depth * 0.4,
  }
}

export function unprojectExplorer(x, y, scene = 'concourse') {
  const entrance = scene === 'entrance'
  const depth = clamp((690 - y) / (entrance ? 110 : 360), 0, 0.96)
  return {
    x: clamp((x - 600) / ((entrance ? 420 : 460) - depth * (entrance ? 100 : 180)), -0.95, 0.95),
    depth,
  }
}

