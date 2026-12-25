import assert from 'node:assert/strict'
import test from 'node:test'
import { frameElapsed } from '../src/utils/frameClock.js'

test('frameElapsed uses startedAt for immediate first-frame movement when valid', () => {
  assert.equal(frameElapsed(1016, null, 1000), 0.016)
  assert.equal(frameElapsed(1000, null, 1000), 0)
  assert.equal(frameElapsed(1080, null, 1000), 0.05)
})

test('frameElapsed returns 0 when vsync timestamp precedes startedAt or gap is stale', () => {
  assert.equal(frameElapsed(998, null, 1000), 0)
  assert.equal(frameElapsed(1101, null, 1000), 0)
  assert.equal(frameElapsed(16, null, null), 0)
})

test('frameElapsed computes normal frame deltas, clamps spikes, and prevents negative elapsed time', () => {
  assert.equal(frameElapsed(1016, 1000, null), 0.016)
  assert.equal(frameElapsed(1500, 1000, null), 0.05)
  assert.equal(frameElapsed(990, 1000, null), 0)
  assert.equal(frameElapsed(1100, 1000, null, 0.2), 0.1)
})
