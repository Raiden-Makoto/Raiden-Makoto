const STEP = 78
const FIRST_X = 575

export function projectLineLayout(items) {
  const stationXs = items.map((_, index) => FIRST_X + index * STEP)
  const lastX = stationXs.at(-1) ?? FIRST_X
  const lineEnd = lastX + 21
  const extensionEnd = lineEnd + 42
  // Reserve room for the diagonal labels as well as the final station marker.
  const labelWidths = items.map((project) => project.title.length * 8 * Math.SQRT1_2)
  const right = Math.max(1050, extensionEnd + 22, ...stationXs.map((x, index) => x + 3 + labelWidths[index] + 12))
  const top = Math.min(360, 499 - Math.max(0, ...labelWidths) - 12)
  return {
    stationXs, lineEnd, extensionEnd,
    contentViewBox: `550 ${top} ${right - 550} ${560 - top}`,
    width: right - 550 + 20,
    height: 560 - top + 20,
  }
}
