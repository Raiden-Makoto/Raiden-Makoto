import assert from 'node:assert/strict'
import test from 'node:test'
import { setImmediate } from 'node:timers'
import { createWorkTrainAudio } from '../src/utils/workTrainAudio.js'

function audioHarness({ delayed = false, blocked = false } = {}) {
  const sources = []
  const decodes = []
  let closed = false
  let aborted = false
  const sound = createWorkTrainAudio({
    hornUrl: 'horn', bellUrl: 'bell',
    load: async (url, { signal }) => {
      signal.addEventListener('abort', () => { aborted = true })
      return { ok: true, arrayBuffer: async () => url }
    },
    AudioContextClass: class {
      destination = {}
      decodeAudioData(data) { return delayed ? new Promise((resolve) => decodes.push(() => resolve(data))) : Promise.resolve(data) }
      resume() { return blocked ? Promise.reject(new Error('Autoplay blocked')) : Promise.resolve() }
      close() { closed = true; return Promise.resolve() }
      createBufferSource() {
        const source = { playbackRate: { value: 1 }, connect() {}, disconnect() {}, start() { this.started = true }, stop() { this.stopped = true } }
        sources.push(source)
        return source
      }
    },
  })
  return { sound, sources, decodes, get closed() { return closed }, get aborted() { return aborted } }
}

const flush = () => new Promise((resolve) => setImmediate(resolve))

test('summoning sounds the horn at 1.5x and entry starts one looping bell until exit', async () => {
  const h = audioHarness()
  h.sound.summon()
  await flush()
  assert.equal(h.sources.length, 1)
  assert.equal(h.sources[0].buffer, 'horn')
  assert.equal(h.sources[0].playbackRate.value, 1.5)
  assert.equal(h.sources[0].loop, false)
  h.sound.enter()
  h.sound.enter()
  await flush()
  assert.equal(h.sources.length, 2)
  assert.equal(h.sources[1].buffer, 'bell')
  assert.equal(h.sources[1].loop, true)
  assert.equal(h.sources[1].playbackRate.value, 1)
  h.sound.leave()
  assert.equal(h.sources[1].stopped, true)
  h.sound.finish()
  assert.equal(h.sources[0].stopped, true)
  h.sound.dispose()
  assert.equal(h.closed, true)
  assert.equal(h.aborted, true)
})

test('leaving or unmounting before decoding completes prevents late sound playback', async () => {
  for (const cleanup of ['finish', 'dispose']) {
    const h = audioHarness({ delayed: true })
    h.sound.summon()
    h.sound.enter()
    await flush()
    h.sound[cleanup]()
    h.decodes.forEach((resolve) => resolve())
    await flush()
    assert.equal(h.sources.length, 0)
    h.sound.dispose()
  }
})

test('an old bell request cannot restart after the train leaves or overlap the next pass', async () => {
  const h = audioHarness({ delayed: true })
  h.sound.summon()
  h.sound.enter()
  h.sound.leave()
  await flush()
  h.decodes.forEach((resolve) => resolve())
  await flush()
  assert.deepEqual(h.sources.map((source) => source.buffer), ['horn'])
  h.sound.finish()
  h.sound.summon()
  h.sound.enter()
  await flush()
  assert.deepEqual(h.sources.filter((source) => !source.stopped).map((source) => source.buffer), ['horn', 'bell'])
  h.sound.dispose()
  assert.ok(h.sources.every((source) => source.stopped))
})

test('blocked audio and unavailable audio APIs do not break train calls', async () => {
  const h = audioHarness({ blocked: true })
  h.sound.unlock()
  h.sound.summon()
  h.sound.enter()
  await flush()
  assert.equal(h.sources.length, 0)
  h.sound.dispose()
  const silent = createWorkTrainAudio({})
  for (const method of ['unlock', 'summon', 'enter', 'leave', 'finish', 'dispose']) silent[method]()
})
