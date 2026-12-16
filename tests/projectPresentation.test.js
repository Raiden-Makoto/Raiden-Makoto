import assert from 'node:assert/strict'
import test from 'node:test'
import { projectLineLayout } from '../src/utils/projectLineLayout.js'
import { daysUntilProjectRelease, isProjectUpcoming } from '../src/utils/projectDates.js'

test('map geometry grows with project count without clipping stations or the extension', () => {
  let previousWidth = 0
  for (const count of [0, 1, 6, 7, 12, 30]) {
    const items = Array.from({ length: count }, (_, index) => ({ title: `Project ${index}` }))
    const layout = projectLineLayout(items)
    const [left, top, width, height] = layout.contentViewBox.split(' ').map(Number)
    assert.equal(layout.stationXs.length, count)
    assert.ok(layout.width >= previousWidth)
    assert.ok(layout.extensionEnd < left + width)
    for (const x of layout.stationXs) {
      assert.ok(x - 9 > left && x + 9 < left + width)
      assert.ok(top < 499 && top + height > 527)
    }
    for (let i = 1; i < layout.stationXs.length; i++) assert.equal(layout.stationXs[i] - layout.stationXs[i - 1], 78)
    previousWidth = layout.width
  }
})

test('long diagonal station names receive additional space', () => {
  const title = 'An unusually long project station title that needs room'
  const layout = projectLineLayout([{ title }])
  const [left, top, width] = layout.contentViewBox.split(' ').map(Number)
  const reach = title.length * 8 * Math.SQRT1_2
  assert.ok(layout.stationXs[0] + 3 + reach < left + width)
  assert.ok(499 - reach > top)
})

test('future projects become available on their release date', () => {
  const project = { releaseDate: '2027-01-01' }
  assert.equal(isProjectUpcoming(project, new Date('2026-12-31T05:00:00Z')), true)
  assert.equal(isProjectUpcoming(project, new Date('2027-01-01T05:00:00Z')), false)
  assert.equal(isProjectUpcoming({}), false)
})

test('grand-opening countdown counts calendar days across the year boundary and stops at zero', () => {
  const project = { releaseDate: '2027-01-01' }
  assert.equal(daysUntilProjectRelease(project, new Date('2026-12-15T05:00:00Z')), 17)
  assert.equal(daysUntilProjectRelease(project, new Date('2026-12-31T05:00:00Z')), 1)
  assert.equal(daysUntilProjectRelease(project, new Date('2027-01-01T05:00:00Z')), 0)
  assert.equal(daysUntilProjectRelease(project, new Date('2027-01-02T05:00:00Z')), 0)
  assert.equal(daysUntilProjectRelease({}), 0)
})
