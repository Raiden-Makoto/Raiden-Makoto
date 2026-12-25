export function frameElapsed(time, lastTime, startedAt = null, maxElapsed = 0.05) {
  const raw = lastTime === null
    ? (startedAt !== null && time >= startedAt && time - startedAt <= 100 ? (time - startedAt) / 1000 : 0)
    : Math.max(0, (time - lastTime) / 1000)
  return Math.min(raw, maxElapsed)
}
