export function createWorkTrainAudio({ hornUrl, bellUrl, AudioContextClass, load = fetch }) {
  if (!AudioContextClass) return { summon() {}, enter() {}, leave() {}, finish() {}, unlock() {}, dispose() {} }
  const context = new AudioContextClass()
  const abort = new AbortController()
  const sources = { horn: null, bell: null }
  const versions = { horn: 0, bell: 0 }
  let active = false
  let disposed = false
  let ringing = false
  const decode = (url) => load(url, { signal: abort.signal })
    .then((response) => { if (!response.ok) throw new Error('Unable to load work train sound'); return response.arrayBuffer() })
    .then((data) => context.decodeAudioData(data))
    .catch(() => null)
  const buffers = { horn: decode(hornUrl), bell: decode(bellUrl) }
  const stop = (kind) => {
    versions[kind]++
    const source = sources[kind]
    if (source) {
      source.onended = null
      source.stop()
      source.disconnect()
      sources[kind] = null
    }
  }
  const play = async (kind, loop, rate) => {
    const version = ++versions[kind]
    try {
      const buffer = await buffers[kind]
      if (!buffer || disposed || !active || versions[kind] !== version) return
      await context.resume()
      if (disposed || !active || versions[kind] !== version) return
      const source = context.createBufferSource()
      source.buffer = buffer
      source.loop = loop
      source.playbackRate.value = rate
      source.connect(context.destination)
      sources[kind] = source
      source.onended = () => { if (sources[kind] === source) sources[kind] = null; source.disconnect() }
      source.start()
    } catch { /* Audio restrictions must never delay the train. */ }
  }
  const finish = () => {
    active = false
    ringing = false
    stop('horn')
    stop('bell')
  }
  return {
    summon() { if (disposed) return; finish(); active = true; play('horn', false, 1.5) },
    enter() { if (disposed || !active || ringing) return; ringing = true; play('bell', true, 1) },
    leave() { ringing = false; stop('bell') },
    finish,
    unlock() { if (!disposed) context.resume().catch(() => {}) },
    dispose() { disposed = true; finish(); abort.abort(); context.close().catch(() => {}) },
  }
}
