import assert from 'node:assert/strict'
import test from 'node:test'
import { createWorkTrainTraffic, WORK_TRAIN, workTrainX } from '../src/utils/workTrain.js'

function trafficHarness({ busy = false, direction = 1, random = 0.5 } = {}) {
  const timers = new Map()
  const passes = []
  let id = 0
  let visible = true
  const traffic = createWorkTrainTraffic({
    schedule(callback, delay) { timers.set(++id, { callback, delay }); return id },
    cancel: (id) => timers.delete(id),
    random: () => random,
    canPass: () => visible,
    onPass: (direction) => passes.push(direction),
    busy, direction,
  })
  return {
    traffic, timers, passes,
    hide() { visible = false },
    show() { visible = true },
    fire() {
      assert.equal(timers.size, 1)
      const [id, timer] = [...timers][0]
      timers.delete(id)
      timer.callback()
    },
  }
}

test('maintenance passes wait 40–60 seconds and alternate only after clearing the station', () => {
  for (const [random, delay] of [[0, 40000], [0.5, 50000], [1, 60000]]) {
    const h = trafficHarness({ random })
    for (const direction of [1, -1, 1, -1]) {
      assert.equal([...h.timers.values()][0].delay, delay)
      h.fire()
      assert.equal(h.passes.at(-1), direction)
      assert.equal(h.timers.size, 0, 'No next interval runs during a pass')
      h.traffic.finishPass()
    }
    h.traffic.dispose()
    assert.equal(h.timers.size, 0)
  }
})

test('a passenger request waits for an active maintenance pass, then reserves the track', () => {
  const h = trafficHarness()
  h.fire()
  let summoned = 0
  h.traffic.reserve(() => { summoned++ })
  assert.equal(summoned, 0)
  h.traffic.finishPass()
  assert.equal(summoned, 1)
  assert.equal(h.timers.size, 0)
  h.traffic.setBusy(true)
  h.traffic.setBusy(false)
  assert.equal(h.timers.size, 1)
  h.fire()
  assert.deepEqual(h.passes, [1, -1])
  h.traffic.dispose()
})

test('idle maintenance yields immediately and remains idle through passenger arrival and departure', () => {
  const h = trafficHarness()
  let summoned = false
  h.traffic.reserve(() => { summoned = true })
  assert.equal(summoned, true)
  assert.equal(h.timers.size, 0)
  h.traffic.setBusy(true)
  assert.equal(h.timers.size, 0)
  h.traffic.setBusy(false)
  assert.equal(h.timers.size, 1)
  h.traffic.dispose()

  const arrival = trafficHarness({ busy: true, direction: -1 })
  assert.equal(arrival.timers.size, 0)
  arrival.traffic.setBusy(false)
  arrival.fire()
  assert.deepEqual(arrival.passes, [-1])
  arrival.traffic.dispose()
})

test('background tabs skip passes without changing direction and unmount discards queued requests', () => {
  const h = trafficHarness()
  h.hide()
  h.fire()
  assert.deepEqual(h.passes, [])
  h.show()
  h.fire()
  let summoned = false
  h.traffic.reserve(() => { summoned = true })
  h.traffic.dispose()
  h.traffic.finishPass()
  assert.equal(summoned, false)
  assert.equal(h.timers.size, 0)
})

test('maintenance passes fully clear both edges at equal speed in either direction', () => {
  const width = 1704
  const distance = width + WORK_TRAIN.length + WORK_TRAIN.clearance * 2
  assert.ok(workTrainX(0, width, 1) + WORK_TRAIN.length < 0)
  assert.ok(workTrainX(0, width, -1) > width)
  assert.ok(workTrainX(distance, width, 1) > width)
  assert.ok(workTrainX(distance, width, -1) + WORK_TRAIN.length < 0)
  for (const direction of [-1, 1]) {
    const before = workTrainX(100, width, direction)
    const after = workTrainX(100 + WORK_TRAIN.speed, width, direction)
    assert.equal(after - before, direction * WORK_TRAIN.speed)
  }
})
