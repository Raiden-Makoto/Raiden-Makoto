export const WORK_TRAIN = { length: 1620, height: 380, roofY: 340, speed: 270, clearance: 100 }

export function workTrainX(distance, worldWidth, direction) {
  return direction === -1 ? worldWidth + WORK_TRAIN.clearance - distance : -WORK_TRAIN.length - WORK_TRAIN.clearance + distance
}

// Reserve the track before summoning a passenger service. An active maintenance
// pass finishes first; an idle maintenance service yields immediately.
export function createWorkTrainTraffic({ schedule, cancel, random = Math.random, canPass = () => true, onPass, direction = 1, busy = false }) {
  let timer = null
  let passing = false
  let reserved = false
  let pending = null
  let disposed = false
  let nextDirection = direction

  const clear = () => {
    if (timer !== null) cancel(timer)
    timer = null
  }
  const wait = () => {
    if (disposed || busy || reserved || passing || timer !== null) return
    timer = schedule(() => {
      timer = null
      if (!canPass()) { wait(); return }
      passing = true
      onPass(nextDirection)
    }, 40000 + random() * 20000)
  }

  wait()
  return {
    setBusy(value) {
      busy = value
      if (busy) clear()
      else { reserved = false; wait() }
    },
    reserve(callback) {
      if (disposed) return
      reserved = true
      clear()
      if (passing) pending = callback
      else callback()
    },
    finishPass() {
      if (disposed || !passing) return
      passing = false
      nextDirection *= -1
      const callback = pending
      pending = null
      if (callback) callback()
      wait()
    },
    dispose() { disposed = true; clear(); pending = null },
  }
}
