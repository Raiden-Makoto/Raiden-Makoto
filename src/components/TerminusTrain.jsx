import { useEffect, useId, useRef, useState } from 'react'
import doorChimeUrl from '../assets/sounds/doorchime.wav'
import { TERMINUS_TRAIN, TRAIN_SIGN_FONT_SIZE, TRAIN_SIGN_INTERVAL_MS, isTrainSignLastStop, randomTrainCarNumber, terminusTrainArrivalPose, terminusTrainDeparturePose, terminusTrainDoors, terminusTrainPose, terminusTrainStopX, trainDestinationSignText } from '../utils/terminusTrain'

function TrainDestinationSign({ windowX, direction, destination, lastStop = false }) {
  const [showDestination, setShowDestination] = useState(false)
  useEffect(() => {
    if (lastStop) return
    const timer = window.setInterval(() => setShowDestination((current) => !current), TRAIN_SIGN_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [lastStop])
  const text = trainDestinationSignText(destination, showDestination, lastStop)
  return (
    <g data-window-line-sign={direction} fontFamily="inherit">
      <rect x={windowX + 3} y="96" width="244" height="38" fill="#453050" />
      <path d={`M${windowX + 3} 96h244M${windowX + 3} 134h244`} stroke="#b895d4" strokeWidth="2" />
      <path d={`M${windowX + 11} 103h24v24h-24Z`} fill="#a878cc" />
      <path d={`M${windowX + 11} 103h7v24h-7Z`} fill="#76528e" />
      <text x={windowX + 23} y="120.5" textAnchor="middle" fill="#f5edf9" fontSize="16">M</text>
      <text x={windowX + 141} y={115 + TRAIN_SIGN_FONT_SIZE * 0.35} textAnchor="middle" fill="#f5edf9" fontSize={TRAIN_SIGN_FONT_SIZE}>{text}</text>
    </g>
  )
}

function TrainDoors({ id, train, floor }) {
  return (
    <svg viewBox={`0 0 ${train.length} ${train.height}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-front-body`} x2="0" y2="1"><stop stopColor="#ece8ef" /><stop offset="0.15" stopColor="#bcb5c5" /><stop offset="0.53" stopColor="#d6d0de" /><stop offset="1" stopColor="#786b85" /></linearGradient>
        <linearGradient id={`${id}-front-glass`} x2="1" y2="1"><stop stopColor="#21182e" /><stop offset="0.6" stopColor="#4e3c60" /><stop offset="1" stopColor="#2b2038" /></linearGradient>
        {train.doorCenters.map((center, index) => <clipPath key={center} id={`${id}-front-door-${index}`}><rect x={center - train.doorWidth / 2} y={train.doorTop} width={train.doorWidth} height={floor - train.doorTop} /></clipPath>)}
      </defs>
      {train.doorCenters.map((center, index) => {
        const left = center - train.doorWidth / 2
        return (
          <g key={center}>
            <g clipPath={`url(#${id}-front-door-${index})`}>
              {[-1, 1].map((side) => {
                const x = side === -1 ? left : center
                const windowX = x + 10
                const windowY = train.doorTop + 22
                const windowWidth = train.doorWidth / 2 - 20
                return (
                  <g key={side} data-door-leaf={side}>
                    <path d={`M${x} ${train.doorTop}h${train.doorWidth / 2}V${floor}H${x}Z M${windowX + 8} ${windowY}h${windowWidth - 16}q8 0 8 8v131q0 8-8 8h-${windowWidth - 16}q-8 0-8-8V${windowY + 8}q0-8 8-8Z`} fillRule="evenodd" fill={`url(#${id}-front-body)`} stroke="#766781" strokeWidth="2" />
                    <rect x={x + 10} y={train.doorTop + 22} width={train.doorWidth / 2 - 20} height="147" rx="8" fill={`url(#${id}-front-glass)`} fillOpacity="0.6" stroke="#695c76" strokeWidth="3" />
                    <path d={`M${x} 214h${train.doorWidth / 2}v32H${x}Z`} fill="#775094" />
                    <path d={`M${side === -1 ? center - 8 : center + 8} 234v38`} stroke="#e9dfef" strokeWidth="3" />
                  </g>
                )
              })}
            </g>
            <path d={`M${left - 2} ${floor}h${train.doorWidth + 4}`} stroke="#ddd2e6" strokeWidth="4" />
          </g>
        )
      })}
    </svg>
  )
}

function TerminusTrain({ destination, carNumber, controllerRef, onPhaseChange, onBoard, boarded, arrivalMode = false, onTransitFrame, leaveEmpty = false, direction = 1, arrivalDirection = direction }) {
  const trainRef = useRef(null)
  const doorsRef = useRef(null)
  const [phase, setPhase] = useState(arrivalMode ? 'arriving' : 'waiting')
  const [worldWidth, setWorldWidth] = useState(null)
  const [generatedCarNumber] = useState(() => randomTrainCarNumber())
  const displayCarNumber = carNumber ?? generatedCarNumber
  const id = useId()
  const train = TERMINUS_TRAIN
  const floor = train.floorY - train.roofY
  const lightDirection = ['chiming', 'closing', 'ready', 'departing', 'gone'].includes(phase) ? direction : arrivalDirection
  const lineSignWindowX = lightDirection === -1 ? 583 : train.length - 583 - 250

  useEffect(() => {
    const element = trainRef.current
    const doorsElement = doorsRef.current
    const leaves = doorsElement.querySelectorAll('[data-door-leaf]')
    let width = element.parentElement.clientWidth
    setWorldWidth(width)
    let frame = null
    let arrivalTimer = null
    const arrivalStartedAt = performance.now()
    let departureStartedAt = null
    let departureRequested = false
    let departingEmpty = false
    let active = true
    let currentPhase = arrivalMode ? 'arriving' : 'waiting'
    let paintedX = null
    let paintedDoors = null
    let audioSource = null
    const abort = new AbortController()
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    const audioContext = AudioContextClass ? new AudioContextClass() : null
    const fallbackAudio = audioContext ? null : new Audio(doorChimeUrl)
    if (fallbackAudio) fallbackAudio.preload = 'auto'
    const chimeBuffer = audioContext
      ? fetch(doorChimeUrl, { signal: abort.signal })
        .then((response) => { if (!response.ok) throw new Error('Unable to load door chime'); return response.arrayBuffer() })
        .then((data) => audioContext.decodeAudioData(data))
        .catch(() => null)
      : Promise.resolve(null)
    const controller = { phase: currentPhase, direction: arrivalDirection, departureDirection: direction, x: terminusTrainPose(0, width, { direction: arrivalDirection }).x, doors: terminusTrainDoors(width, arrivalDirection) }
    controllerRef.current = controller
    onPhaseChange(currentPhase)

    const poseAt = (time) => {
      if (departureStartedAt !== null) return terminusTrainDeparturePose(time - departureStartedAt, width, { empty: departingEmpty, direction, stopDirection: arrivalDirection })
      if (arrivalMode) return terminusTrainArrivalPose(time - arrivalStartedAt, width, { direction: arrivalDirection })
      const pose = terminusTrainPose(time - arrivalStartedAt, width, { direction: arrivalDirection })
      return departureRequested ? { ...pose, phase: 'chiming' } : pose
    }
    const paint = (pose) => {
      if (pose.x !== paintedX) {
        element.style.transform = `translate3d(${pose.x}px, 0, 0)`
        doorsElement.style.transform = element.style.transform
        paintedX = pose.x
      }
      if (pose.doors !== paintedDoors) {
        leaves.forEach((leaf) => leaf.setAttribute('transform', `translate(${Number(leaf.dataset.doorLeaf) * pose.doors * train.doorWidth / 2} 0)`))
        paintedDoors = pose.doors
      }
      controller.phase = pose.phase
      controller.x = pose.x
      onTransitFrame?.(pose)
      if (pose.phase !== currentPhase) {
        currentPhase = pose.phase
        setPhase(pose.phase)
        onPhaseChange(pose.phase)
      }
    }
    const tick = (time) => {
      frame = null
      const pose = poseAt(time)
      paint(pose)
      if (!['open', 'gone', 'chiming'].includes(pose.phase)) frame = window.requestAnimationFrame(tick)
    }
    const closeDoors = () => {
      if (!active || departureStartedAt !== null) return
      departureStartedAt = performance.now()
      if (frame === null) frame = window.requestAnimationFrame(tick)
    }
    controller.unlockAudio = () => {
      // Resume during the boarding gesture; playback starts only after boarding finishes.
      if (audioContext) audioContext.resume().catch(() => {})
    }
    controller.depart = async ({ empty = false } = {}) => {
      if (!active || (arrivalMode && !empty) || departureRequested || controller.phase !== 'open') return
      departureRequested = true
      departingEmpty = empty
      paint(poseAt(performance.now()))
      // A blocked or suspended audio context must not stall the door animation.
      closeDoors()
      try {
        if (audioContext) {
          const buffer = await chimeBuffer
          if (!active) return
          if (!buffer) { closeDoors(); return }
          await audioContext.resume()
          if (!active) return
          audioSource = audioContext.createBufferSource()
          audioSource.buffer = buffer
          audioSource.connect(audioContext.destination)
          audioSource.onended = () => { audioSource = null }
          audioSource.start()
          closeDoors()
        } else {
          fallbackAudio.onerror = closeDoors
          await fallbackAudio.play()
          closeDoors()
        }
      } catch {
        closeDoors()
      }
    }
    const resize = () => {
      width = element.parentElement.clientWidth
      setWorldWidth(width)
      controller.doors = terminusTrainDoors(width, arrivalDirection)
      paint(poseAt(performance.now()))
    }
    paint(poseAt(performance.now()))
    if (arrivalMode) frame = window.requestAnimationFrame(tick)
    else arrivalTimer = window.setTimeout(() => {
      arrivalTimer = null
      frame = window.requestAnimationFrame(tick)
    }, train.arrivalDelay)
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(element.parentElement)
    return () => {
      active = false
      abort.abort()
      if (arrivalTimer !== null) window.clearTimeout(arrivalTimer)
      if (frame !== null) window.cancelAnimationFrame(frame)
      if (audioSource) { audioSource.onended = null; audioSource.stop() }
      if (audioContext) audioContext.close().catch(() => {})
      if (fallbackAudio) { fallbackAudio.onended = null; fallbackAudio.onerror = null; fallbackAudio.pause() }
      resizeObserver.disconnect()
      if (controllerRef.current === controller) controllerRef.current = null
    }
  }, [arrivalDirection, arrivalMode, controllerRef, direction, onPhaseChange, onTransitFrame, train])

  useEffect(() => {
    if (leaveEmpty) controllerRef.current?.depart({ empty: true })
    else if (boarded && !arrivalMode) controllerRef.current?.depart()
  }, [arrivalMode, boarded, controllerRef, leaveEmpty])

  return (
    <>
    <div className="terminus-train" ref={trainRef} style={{ top: train.roofY, width: train.length, height: train.height }} data-phase={phase}>
      <svg viewBox={`0 0 ${train.length} ${train.height}`} role="img" aria-label={`Train to ${destination} station`}>
        <defs>
          <linearGradient id={`${id}-body`} x2="0" y2="1"><stop stopColor="#ece8ef" /><stop offset="0.15" stopColor="#bcb5c5" /><stop offset="0.53" stopColor="#d6d0de" /><stop offset="1" stopColor="#786b85" /></linearGradient>
          <linearGradient id={`${id}-glass`} x2="1" y2="1"><stop stopColor="#21182e" /><stop offset="0.6" stopColor="#4e3c60" /><stop offset="1" stopColor="#2b2038" /></linearGradient>
          <linearGradient id={`${id}-interior`} x2="0" y2="1"><stop stopColor="#c9c1d2" /><stop offset="0.5" stopColor="#aaa0b6" /><stop offset="1" stopColor="#82768f" /></linearGradient>
          {train.doorCenters.map((center, index) => <clipPath key={center} id={`${id}-door-${index}`}><rect x={center - train.doorWidth / 2} y={train.doorTop} width={train.doorWidth} height={floor - train.doorTop} /></clipPath>)}
        </defs>
        <path d={`M150 10H${train.length - 150}Q${train.length - 60} 10 ${train.length - 30} 80L${train.length - 6} 177V335Q${train.length - 6} 363 ${train.length - 35} 363H35Q6 363 6 335V177L30 80Q60 10 150 10Z`} fill={`url(#${id}-body)`} stroke="#5e506c" strokeWidth="4" />
        <path d={`M56 61Q93 18 168 18H${train.length - 168}q75 0 112 43`} fill="none" stroke="#fbf7ff" strokeWidth="5" />
        <path d={`M22 214H${train.length - 22}v32H22Z`} fill="#775094" />
        <path d={`M22 214H${train.length - 22}`} stroke="#b895d4" strokeWidth="5" />
        <path d={`M22 279H${train.length - 22}M22 300H${train.length - 22}`} stroke="#aaa0b5" strokeWidth="2" />
        {[-1, 1].map((side) => (
          <g key={side} transform={side === -1 ? `translate(${train.length} 0) scale(-1 1)` : undefined}>
            {[{ x: 192, width: 145 }, { x: 583, width: 250 }].map(({ x, width }) => (
              <g key={x}>
                <rect x={x} y="66" width={width} height="132" rx="12" fill={`url(#${id}-glass)`} stroke="#695c76" strokeWidth="6" />
                <path d={`M${x + 16} 81h${width - 36}l-50 99h-${width - 70}Z`} fill="#d6bfec" opacity="0.1" />
              </g>
            ))}
            <path d="M152 66H88q-28 8-44 57l-8 75h116Z" fill={`url(#${id}-glass)`} stroke="#695c76" strokeWidth="6" />
          </g>
        ))}
        <TrainDestinationSign windowX={lineSignWindowX} direction={lightDirection === -1 ? 'left' : 'right'} destination={destination} lastStop={isTrainSignLastStop(arrivalMode, phase)} />
        {[240, train.length - 240].map((x) => (
          <text key={x} x={x} y="239" textAnchor="middle" fontFamily="inherit" fill="#f3e7fd" fontSize="20">{displayCarNumber}</text>
        ))}
        <rect x={train.length - 45} y="220" width="23" height="14" rx="4" fill={lightDirection === -1 ? '#bd3c4e' : '#f6f0de'} stroke="#81758b" strokeWidth="2" />
        <rect x="22" y="220" width="23" height="14" rx="4" fill={lightDirection === -1 ? '#f6f0de' : '#bd3c4e'} stroke="#81758b" strokeWidth="2" />
        {train.doorCenters.map((center, index) => {
          const left = center - train.doorWidth / 2
          const backLeft = left + 22
          const backRight = left + train.doorWidth - 22
          const backTop = train.doorTop + 22
          const backFloor = floor - train.interiorDepth
          return (
            <g key={center}>
              <rect x={left - 5} y={train.doorTop - 4} width={train.doorWidth + 10} height={floor - train.doorTop + 10} rx="5" fill="#5e506b" />
              <rect x={left} y={train.doorTop} width={train.doorWidth} height={floor - train.doorTop} fill="#2c2237" />
              <g clipPath={`url(#${id}-door-${index})`}>
                <g aria-label="Closed doors on the opposite side of the carriage">
                  <path d={`M${left} ${train.doorTop}H${left + train.doorWidth}L${backRight} ${backTop}H${backLeft}Z`} fill="#c4bacf" />
                  <path d={`M${left} ${train.doorTop}L${backLeft} ${backTop}V${backFloor}L${left} ${floor}Z`} fill="#85758f" />
                  <path d={`M${left + train.doorWidth} ${train.doorTop}L${backRight} ${backTop}V${backFloor}L${left + train.doorWidth} ${floor}Z`} fill="#6c5d78" />
                  <rect x={backLeft} y={backTop} width={backRight - backLeft} height={backFloor - backTop} rx="3" fill={`url(#${id}-interior)`} stroke="#685b74" strokeWidth="4" />
                  {[-1, 1].map((side) => {
                    const x = side === -1 ? backLeft : center
                    return (
                      <g key={side}>
                        <rect x={x + 8} y={backTop + 19} width={(backRight - backLeft) / 2 - 16} height="116" rx="5" fill={`url(#${id}-glass)`} stroke="#6d607a" strokeWidth="3" />
                        <path d={`M${x + 13} ${backTop + 26}h24l-14 99h-10Z`} fill="#d9c8e7" opacity="0.12" />
                        <path d={`M${center + side * 9} ${backTop + 151}v31`} stroke="#e5dce9" strokeWidth="3" strokeLinecap="round" />
                      </g>
                    )
                  })}
                  <path d={`M${center} ${backTop}V${backFloor}`} stroke="#5d4f69" strokeWidth="2" />
                  <path d={`M${left} ${floor}L${backLeft} ${backFloor}H${backRight}L${left + train.doorWidth} ${floor}Z`} fill="#66596f" />
                  <path d={`M${backLeft} ${backFloor}H${backRight}M${left + 10} ${train.doorTop + 18}V${floor - 16}M${left + train.doorWidth - 10} ${train.doorTop + 18}V${floor - 16}`} fill="none" stroke="#bbadca" strokeWidth="3" />
                </g>
              </g>
            </g>
          )
        })}
      </svg>
      {phase === 'open' && !boarded && !arrivalMode && train.doorCenters.filter((center) => {
        const x = center + terminusTrainStopX(worldWidth, arrivalDirection)
        return x >= train.doorWidth / 2 && x <= worldWidth - train.doorWidth / 2
      }).map((center) => (
        <button key={center} className="terminus-train-door" type="button" style={{ left: center - train.doorWidth / 2, top: train.doorTop, width: train.doorWidth, height: floor - train.doorTop }}
          onClick={() => onBoard(center + terminusTrainStopX(trainRef.current.parentElement.clientWidth, arrivalDirection))} aria-label={`Board the train to ${destination} station`} />
      ))}
    </div>
    <div className="terminus-train terminus-train-front" ref={doorsRef} style={{ top: train.roofY, width: train.length, height: train.height }} data-phase={phase}>
      <TrainDoors id={id} train={train} floor={floor} />
    </div>
    </>
  )
}

export default TerminusTrain
