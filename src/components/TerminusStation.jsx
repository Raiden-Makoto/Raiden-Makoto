import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import StationCharacter from './StationCharacter'
import ProjectLineMap from './ProjectLineMap'
import ProjectStationDisplay from './ProjectStationDisplay'
import TerminusTrain from './TerminusTrain'
import StationWorkTrain from './StationWorkTrain'
import { TERMINUS_TRAIN, canDisembarkTrain, nearestTrainDoor, randomTrainCarNumber, returnTrainDirections, terminusTrainStopX, trainBoardingPose, trainDisembarkingPose } from '../utils/terminusTrain'
import { PROJECT_LINE_PROJECTS, projectTravelDirection } from '../utils/projectLine'
import { projectLineLayout } from '../utils/projectLineLayout'
import { TERMINUS_DESTINATION } from '../utils/stationRoutes'
import iticsePoster from '../assets/pubs/previews/ITiCSE_2026_Poster_653.png'
import qce24Paper from '../assets/pubs/previews/QCE24Paper.png'
import qce23Abstract from '../assets/pubs/previews/QCE23Abstract.png'
import jeiPaper from '../assets/pubs/previews/JEIPaper.png'
import iticsePdf from '../assets/pubs/ITiCSE_2026_Poster_653.pdf'
import qce24Pdf from '../assets/pubs/QCE24Paper.pdf'
import qce23Pdf from '../assets/pubs/QCE23Abstract.pdf'
import jeiPdf from '../assets/pubs/JEIPaper.pdf'
import { TERMINUS, stepTerminusWalk, terminusCamera } from '../utils/terminusMovement'
import { frameElapsed } from '../utils/frameClock'
import './TerminusStation.css'

const mapLayout = projectLineLayout(PROJECT_LINE_PROJECTS)

function PublicationPoster({ x, preview, pdf, number, label }) {
  return (
    <a
      className="terminus-publication"
      style={{ left: `calc(var(--station-layout-offset, 0px) + ${x}px)` }}
      href={pdf}
      download={`publications${number}.pdf`}
      aria-label={`Download ${label}`}
      aria-describedby="terminus-paper-tooltip"
    >
      <img src={preview} alt={`${label}, first page`} draggable="false" decoding="async" />
    </a>
  )
}

function PlatformDangerSign({ x }) {
  return (
    <g transform={`translate(${x} 332)`} role="img" aria-label="Caution: stand behind yellow line. Danger: high voltage. Restricted area, do not enter." fontFamily="Arial, sans-serif" textAnchor="middle" fontWeight="700">
      <rect x="1" y="2" width="68" height="116" rx="3" fill="#302637" opacity="0.3" />
      <rect width="68" height="116" rx="3" fill="#efb52b" stroke="#9c741c" />
      <text x="34" y="11" fontSize="7.8" fill="#18120a">CAUTION</text>
      <text x="34" y="20" fontSize="6.6" fill="#18120a">Stand Behind</text>
      <text x="34" y="28" fontSize="6.6" fill="#18120a">Yellow Line</text>
      <path d="M4 33h60" stroke="#cd9020" />
      <text x="34" y="44" fontSize="9.2" fill="#a51d11">DANGER</text>
      <text x="34" y="52" fontSize="6" fill="#18120a">HIGH VOLTAGE</text>
      <g transform="translate(19 66)">
        <circle r="10" fill="#f6edd7" stroke="#a51d11" strokeWidth="1.5" />
        <path d="M-6 5h11M-3 4v-7m0 1 5 3m-5-3-3 4m3 0 5 4" fill="none" stroke="#20180e" strokeWidth="1.5" />
        <circle cy="-5" r="1.8" fill="#20180e" />
        <path d="m-7-7 14 14" stroke="#a51d11" strokeWidth="1.8" />
      </g>
      <g transform="translate(49 66)">
        <circle r="10" fill="#221810" stroke="#a51d11" strokeWidth="1.5" />
        <path d="m-1-7-3 7h4l-1 7 6-10H1l3-4Z" fill="#f7edd4" />
        <path d="m-7-7 14 14" stroke="#a51d11" strokeWidth="1.8" />
      </g>
      <text x="34" y="85" fontSize="6.5" fill="#18120a">RESTRICTED AREA</text>
      <text x="34" y="94" fontSize="7.2" fill="#18120a">DO NOT ENTER</text>
      <text x="34" y="102" fontSize="5.2" fill="#18120a">ALARM WILL SOUND</text>
      <text x="34" y="109" fontSize="3.8" fill="#18120a">Violators will be prosecuted</text>
      {[[4, 4], [64, 4], [4, 112], [64, 112]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1" fill="#c9bb99" stroke="#8e762e" strokeWidth="0.5" />)}
    </g>
  )
}

const TerminusArtwork = memo(function TerminusArtwork({ isTerminus, stationName, worldWidth, layoutOffset }) {
  const artworkWidth = isTerminus ? TERMINUS.width : worldWidth
  return (
    <svg className="terminus-artwork" viewBox={`0 0 ${artworkWidth} ${TERMINUS.height}`} preserveAspectRatio="none" role="group" aria-label={`${stationName}, with a Project Line map, two warning signs${isTerminus ? ', and four publication posters' : ''}.`}>
      <defs>
        <pattern id="terminus-wall" width="100" height="75" patternUnits="userSpaceOnUse">
          <rect width="100" height="75" fill="#b5afb9" stroke="#9a909f" />
          <path d="M3 3h94" stroke="#e3dce8" strokeOpacity="0.45" />
        </pattern>
        <linearGradient id="terminus-metal"><stop stopColor="#746c7c" /><stop offset="0.35" stopColor="#ded8e3" /><stop offset="0.6" stopColor="#b7aebf" /><stop offset="1" stopColor="#716579" /></linearGradient>

      </defs>
      <path d={`M0 0h${artworkWidth}v780H0Z`} fill="url(#terminus-wall)" />
      <path d={`M0 0h${artworkWidth}v36H0Z`} fill="#5b4b66" />
      <path d={`M0 36h${artworkWidth}M0 45h${artworkWidth}`} stroke="#cec3d6" strokeWidth="3" />
      <g transform={`translate(${layoutOffset} 0)`}>
        <g transform="translate(52 0)">
          <rect x="570" y="110" width="460" height="68" rx="3" fill="#453050" stroke="url(#terminus-metal)" strokeWidth="6" />
          <path d="M578 118h52v52h-52Z" fill="#a878cc" />
          <path d="M578 118h15v52h-15Z" fill="#76528e" />
          <text x="604" y="154" textAnchor="middle" fill="#f5edf9" fontSize="29">M</text>
          <text x="825" y={isTerminus ? 146 : 154} textAnchor="middle" fill="#f5edf9" fontSize={Math.min(30, 540 / stationName.length)}>{stationName}</text>
          {isTerminus && <text x="825" y="165" textAnchor="middle" fill="#c8afd9" fontSize="9" letterSpacing="3">TERMINUS</text>}
          <rect x="600" y="202" width="400" height="34" rx="3" fill="#453050" stroke="url(#terminus-metal)" strokeWidth="4" />
          <text x="800" y="223.5" textAnchor="middle" fill="#f5edf9" fontSize="13">Pick a destination using the map to view a project</text>
        </g>

        <PlatformDangerSign x={isTerminus ? 278 : 512} />

        <g transform="translate(52 -70)"><ProjectLineMap /></g>

        <PlatformDangerSign x={isTerminus ? 1358 : 1124} />

      </g>

      <rect y={TERMINUS.wallBottom} width={artworkWidth} height={TERMINUS.platformEdgeY - TERMINUS.wallBottom} fill="#211c2a" />
      <path d={`M0 ${TERMINUS.wallBottom}h${artworkWidth}`} stroke="#74657e" strokeWidth="3" />
      {isTerminus && <g>
        <path d={`M${artworkWidth - 30} 45V${TERMINUS.wallBottom}`} stroke="url(#terminus-metal)" strokeWidth="25" />
        <path d={`M${artworkWidth - 12} 45V${TERMINUS.wallBottom}`} stroke="#706078" strokeWidth="5" />
      </g>}
    </svg>
  )
})

const TerminusPlatform = memo(function TerminusPlatform({ worldWidth }) {
  return (
    <svg className="terminus-platform" viewBox={`0 0 ${worldWidth} ${TERMINUS.height}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="terminus-yellow-edge" width="12" height="14" patternUnits="userSpaceOnUse">
          <rect width="12" height="14" fill="#ebc347" />
          <circle cx="3" cy="4" r="1.3" fill="#ad8725" />
          <circle cx="9" cy="11" r="1.3" fill="#ad8725" />
        </pattern>
        <linearGradient id="terminus-floor" x2="0" y2="1"><stop stopColor="#82748d" /><stop offset="1" stopColor="#5a4b65" /></linearGradient>
      </defs>
      <rect y={TERMINUS.platformEdgeY} width={worldWidth} height={TERMINUS.height - TERMINUS.platformEdgeY} fill="url(#terminus-floor)" />
      <path d={`M0 700h${worldWidth}M0 740h${worldWidth}M0 779h${worldWidth}`} stroke="#483950" strokeWidth="2" />
      {Array.from({ length: Math.ceil(worldWidth / 140) + 1 }, (_, index) => <path key={index} d={`M${index * 140 - 40} ${TERMINUS.platformEdgeY}l-70 ${TERMINUS.height - TERMINUS.platformEdgeY}`} stroke="#483950" strokeWidth="2" />)}
      <rect y={TERMINUS.warningLineY} width={worldWidth} height={TERMINUS.warningLineHeight} fill="url(#terminus-yellow-edge)" />
      <path d={`M0 ${TERMINUS.warningLineY + TERMINUS.warningLineHeight + 1}h${worldWidth}`} stroke="#35273e" strokeWidth="2" />
    </svg>
  )
})

function TerminusStation({ spawn, onExit, variant = 'terminus', stationName = 'Cui Station', project = null, arrivalJourney = null, onTravel }) {
  const isTerminus = variant === 'terminus'
  const hasIncomingJourney = Boolean(arrivalJourney)
  const [arrivalNotice, setArrivalNotice] = useState(null)
  const [trainTrip, setTrainTrip] = useState(() => arrivalJourney ? { id: 'arrival', title: arrivalJourney.destination, direction: arrivalJourney.direction === -1 ? -1 : 1, carNumber: arrivalJourney.carNumber ?? randomTrainCarNumber(), arrival: true } : null)
  const arrivingByTrain = Boolean(trainTrip?.arrival)
  const [trainPhase, setTrainPhase] = useState(hasIncomingJourney ? 'arriving' : 'none')
  const [riderState, setRiderState] = useState(hasIncomingJourney ? 'boarded' : 'platform')
  const [trainPassenger, setTrainPassenger] = useState(arrivalJourney?.passenger ?? null)
  const [detailsOnRight] = useState(() => !isTerminus && Math.random() < 0.5)
  const [worldWidth, setWorldWidth] = useState(TERMINUS.width)
  const layoutOffset = isTerminus ? 0 : Math.max(0, (worldWidth - TERMINUS.width) / 2)
  const trainControllerRef = useRef(null)
  const tripIdRef = useRef(0)
  const queuedTripRef = useRef(null)
  const lastDepartureDirectionRef = useRef(arrivalJourney?.direction === 1 ? 1 : -1)
  const viewportRef = useRef(null)
  const worldRef = useRef(null)
  const walkerRef = useRef(null)
  const controlsRef = useRef(null)
  const tooltipRef = useRef(null)
  const mapDialogRef = useRef(null)
  const bodyOverflowRef = useRef(null)
  const transitFadeRef = useRef(null)
  const workTrainTrafficRef = useRef(null)

  const handleTrainPhaseChange = useCallback((phase) => {
    setTrainPhase(phase)
    if (phase === 'gone') lastDepartureDirectionRef.current = trainControllerRef.current?.departureDirection ?? trainControllerRef.current?.direction ?? lastDepartureDirectionRef.current
    if (phase === 'gone' && queuedTripRef.current) {
      const trip = queuedTripRef.current
      queuedTripRef.current = null
      controlsRef.current?.resetForTrain()
      setTrainPhase('waiting')
      const directions = trip.title === TERMINUS_DESTINATION ? returnTrainDirections(lastDepartureDirectionRef.current) : { direction: trip.direction, arrivalDirection: trip.direction }
      setTrainTrip({ ...trip, ...directions, carNumber: randomTrainCarNumber(), id: ++tripIdRef.current })
    }
  }, [])

  const handleTransitFrame = useCallback((pose) => {
    controlsRef.current?.followTrain(pose)
    const fade = transitFadeRef.current
    if (!fade) return
    const opacity = pose.blackout ?? 0
    if (fade.style.opacity !== String(opacity)) fade.style.opacity = String(opacity)
    const active = String(opacity > 0)
    if (fade.dataset.active !== active) fade.dataset.active = active
  }, [])

  useEffect(() => {
    if (trainPhase !== 'gone' || arrivingByTrain || !trainTrip || !trainPassenger || !onTravel) return
    const timer = window.setTimeout(() => {
      onTravel({ destination: trainTrip.title, direction: trainTrip.direction, passenger: trainPassenger, carNumber: trainTrip.carNumber })
    }, 150)
    return () => window.clearTimeout(timer)
  }, [arrivingByTrain, onTravel, trainPassenger, trainPhase, trainTrip])

  const restorePageScroll = () => {
    if (bodyOverflowRef.current !== null) {
      document.body.style.overflow = bodyOverflowRef.current
      bodyOverflowRef.current = null
    }
  }
  const openMap = () => {
    if (mapDialogRef.current.open) return
    setArrivalNotice(null)
    controlsRef.current?.stop()
    bodyOverflowRef.current = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    mapDialogRef.current.showModal()
  }
  const requestTrain = (title, direction) => {
    if (mapDialogRef.current.open) mapDialogRef.current.close()
    restorePageScroll()
    setArrivalNotice(title)
    if (arrivingByTrain && trainPhase !== 'gone') {
      queuedTripRef.current = { title, direction }
      return
    }
    const summon = () => {
      controlsRef.current?.resetForTrain()
      setTrainPhase('waiting')
      const directions = title === TERMINUS_DESTINATION ? returnTrainDirections(lastDepartureDirectionRef.current) : { direction, arrivalDirection: direction }
      setTrainTrip({ id: ++tripIdRef.current, title, ...directions, carNumber: randomTrainCarNumber() })
    }
    if (workTrainTrafficRef.current) workTrainTrafficRef.current.reserve(summon)
    else summon()
  }
  const selectProject = (destinationProject) => requestTrain(destinationProject.title, projectTravelDirection(isTerminus ? null : project, destinationProject))

  const hideTooltip = () => {
    const tooltip = tooltipRef.current
    if (tooltip && !tooltip.hidden) tooltip.hidden = true
  }
  const updateTooltip = (event) => {
    const tooltip = tooltipRef.current
    if (!tooltip) return
    if (event.pointerType === 'touch' || !event.target.closest('.terminus-publication')) {
      hideTooltip()
      return
    }
    const viewport = viewportRef.current
    const bounds = viewport.getBoundingClientRect()
    const pointerX = event.clientX - bounds.left
    const pointerY = event.clientY - bounds.top
    tooltip.hidden = false
    const x = Math.max(8, Math.min(pointerX + 14, viewport.clientWidth - tooltip.offsetWidth - 8))
    const below = pointerY + 20
    const y = below + tooltip.offsetHeight <= viewport.clientHeight - 8
      ? below : Math.max(8, pointerY - tooltip.offsetHeight - 12)
    tooltip.style.left = `${x}px`
    tooltip.style.top = `${y}px`
  }

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    const world = worldRef.current
    const walker = walkerRef.current
    const keys = new Set()
    const leftKeys = ['a', 'arrowleft']
    const rightKeys = ['d', 'arrowright']
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let x = spawn.x
    let target = null
    let pendingDoor = null
    let boarding = null
    let disembarking = null
    const incomingPassenger = arrivalJourney?.passenger
    let boardedDoor = incomingPassenger?.doorCenter ?? null
    let incomingService = Boolean(incomingPassenger)
    let boarded = Boolean(incomingPassenger)
    let gait = boarded ? 'depth' : 'side'
    const walkerHeight = walker.offsetHeight
    let walkerY = boarded ? incomingPassenger.feetY + TERMINUS_TRAIN.roofY : TERMINUS.floorY
    let walkerScale = boarded ? incomingPassenger.height / walkerHeight : 1
    walker.style.setProperty('--boarding-progress', boarded ? '1' : '0')
    let scale = viewport.clientHeight / TERMINUS.height
    let visibleWidth = viewport.clientWidth / scale
    let width = Math.max(TERMINUS.width, visibleWidth)
    world.style.width = `${width}px`
    setWorldWidth(width)
    if (incomingPassenger) x = terminusTrainStopX(width, arrivalJourney.direction) + incomingPassenger.doorCenter
    let camera = terminusCamera(x, visibleWidth, width)
    let frame = null
    let lastTime = null
    let startedAt = null
    let paintedWorldTransform = null
    let paintedWalkerTransform = null

    const paint = (walking, heading = 0) => {
      if (boarding !== null || disembarking !== null || boarded) gait = 'depth'
      else if (heading) gait = 'side'
      const worldTransform = `translate3d(${-camera * scale}px, 0, 0) scale(${scale})`
      const walkerTransform = `translate3d(${x}px, ${walkerY}px, 0) translate(-50%, -100%) scale(${walkerScale})`
      if (worldTransform !== paintedWorldTransform) {
        world.style.transform = worldTransform
        paintedWorldTransform = worldTransform
      }
      if (walkerTransform !== paintedWalkerTransform) {
        walker.style.transform = walkerTransform
        paintedWalkerTransform = walkerTransform
      }
      const attributes = {
        gait,
        onboard: String(boarded),
        walking: String(walking),
      }
      if (heading) attributes.facing = heading < 0 ? 'left' : 'right'
      for (const [name, value] of Object.entries(attributes)) {
        if (walker.dataset[name] !== value) walker.dataset[name] = value
      }
      const zIndex = walkerY <= TERMINUS_TRAIN.floorY ? '3' : '6'
      if (walker.style.zIndex !== zIndex) walker.style.zIndex = zIndex
    }
    const tick = (time) => {
      const elapsed = frameElapsed(time, lastTime, startedAt)
      startedAt = null
      lastTime = time
      const direction = Number(rightKeys.some((key) => keys.has(key))) - Number(leftKeys.some((key) => keys.has(key)))
      let heading = 0
      let walking = false
      if (disembarking !== null) {
        disembarking += elapsed * 1000
        const pose = trainDisembarkingPose(disembarking)
        walkerY = pose.y
        walkerScale = pose.scale
        walker.style.setProperty('--boarding-progress', String(1 - pose.progress))
        walker.dataset.facing = 'right'
        walking = !pose.done
        if (pose.done) {
          disembarking = null
          boarded = false
          boardedDoor = null
          setTrainPassenger(null)
          setRiderState('platform')
        }
      } else if (boarding !== null) {
        boarding += elapsed * 1000
        const pose = trainBoardingPose(boarding)
        walkerY = pose.y
        walkerScale = pose.scale
        walker.style.setProperty('--boarding-progress', String(pose.progress))
        walker.dataset.facing = 'right'
        walking = !pose.done
        if (pose.done) {
          boarding = null
          boarded = true
          boardedDoor = x - trainControllerRef.current.x
          setTrainPassenger({
            doorCenter: boardedDoor,
            height: walkerHeight * walkerScale,
            feetY: walkerY - TERMINUS_TRAIN.roofY,
          })
          setArrivalNotice(null)
          setRiderState('boarded')
        }
      } else if (!boarded) {
        const next = stepTerminusWalk(x, { direction, target, width, allowLeftExit: isTerminus }, elapsed)
        heading = Math.sign(next.x - x)
        walking = heading !== 0
        x = next.x
        if (next.exited) { frame = null; onExit(); return }
        if (next.arrived) {
          target = null
          if (pendingDoor !== null) {
            pendingDoor = null
            boarding = 0
          }
        }
      }
      const desired = terminusCamera(x, visibleWidth, width)
      camera += (desired - camera) * (reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed * 4))
      if (Math.abs(desired - camera) < 0.15) camera = desired
      paint(walking, heading)
      if (boarding !== null || disembarking !== null || keys.size || target !== null || camera !== desired) frame = window.requestAnimationFrame(tick)
      else { frame = null; startedAt = null; lastTime = null; walker.dataset.walking = 'false' }
    }
    const start = () => {
      if (frame === null) {
        startedAt = performance.now()
        frame = window.requestAnimationFrame(tick)
      }
    }
    const moveTo = (destination) => {
      if (boarding !== null || disembarking !== null || pendingDoor !== null || boarded) return
      keys.clear()
      target = !isTerminus ? Math.max(TERMINUS.wallInset, destination)
        : destination <= 25 ? -TERMINUS.exitMargin : destination
      viewport.focus({ preventScroll: true })
      start()
    }
    const stop = () => {
      keys.clear()
      // Focus changes stop manual walking, but must not cancel a committed door crossing.
      if (pendingDoor === null) target = null
      paint(boarding !== null || disembarking !== null || pendingDoor !== null)
      hideTooltip()
    }
    const disembark = () => {
      if (!incomingService || disembarking !== null || !canDisembarkTrain(trainControllerRef.current, boarded)) return
      x = trainControllerRef.current.x + boardedDoor
      trainControllerRef.current.unlockAudio()
      keys.clear()
      target = null
      disembarking = 0
      setRiderState('disembarking')
      viewport.focus({ preventScroll: true })
      start()
    }
    const board = (doorX) => {
      if (incomingService || boarding !== null || disembarking !== null || pendingDoor !== null || boarded) return
      const door = nearestTrainDoor(trainControllerRef.current, doorX, 1)
      if (door === null) return
      trainControllerRef.current.unlockAudio()
      keys.clear()
      pendingDoor = door
      target = door
      setRiderState('boarding')
      viewport.focus({ preventScroll: true })
      start()
    }
    const boardNearest = (distance = Infinity) => {
      const door = nearestTrainDoor(trainControllerRef.current, x, distance)
      if (door !== null) board(door)
    }
    const keyDown = (event) => {
      if (mapDialogRef.current?.open) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const key = event.key.toLowerCase()
      if (key === 's' || key === 'arrowdown') { event.preventDefault(); disembark(); return }
      if (boarding !== null || disembarking !== null || pendingDoor !== null || boarded) {
        if (['a', 'd', 'w', 'arrowleft', 'arrowright', 'arrowup'].includes(key)) event.preventDefault()
        return
      }
      if (key === 'w' || key === 'arrowup') { event.preventDefault(); boardNearest(110); return }
      if (leftKeys.includes(key) || rightKeys.includes(key)) {
        event.preventDefault()
        if (event.repeat && keys.has(key)) return
        hideTooltip()
        keys.add(key)
        target = null
        start()
      } else if (key === ' ' && event.target === viewport) { event.preventDefault(); stop() }
    }
    const keyUp = (event) => keys.delete(event.key.toLowerCase())
    const focusOut = (event) => { if (!viewport.contains(event.relatedTarget)) stop() }
    const resize = () => {
      const previousWidth = width
      scale = viewport.clientHeight / TERMINUS.height
      visibleWidth = viewport.clientWidth / scale
      width = Math.max(TERMINUS.width, visibleWidth)
      world.style.width = `${width}px`
      setWorldWidth(width)
      const shift = trainControllerRef.current?.direction === -1 ? 0 : width - previousWidth
      if (boarding !== null || boarded) x += shift
      if (pendingDoor !== null) {
        pendingDoor += shift
        target += shift
      }
      x = Math.min(x, width - TERMINUS.wallInset)
      camera = terminusCamera(x, visibleWidth, width)
      paint(false)
    }
    controlsRef.current = {
      stop,
      board,
      boardNearest,
      followTrain: (pose) => {
        if (!boarded || disembarking !== null || boardedDoor === null) return
        x = pose.x + boardedDoor
        paint(false)
      },
      disembark,
      resetForTrain: () => {
        stop()
        target = null
        pendingDoor = null
        boarding = null
        boarded = false
        incomingService = false
        boardedDoor = null
        disembarking = null
        gait = 'side'
        setTrainPassenger(null)
        walkerY = TERMINUS.floorY
        walkerScale = 1
        walker.style.setProperty('--boarding-progress', '0')
        setRiderState('platform')
        paint(false)
      },
      moveBy: (distance) => moveTo(x + distance),
      floorClick: (clientX) => moveTo((clientX - viewport.getBoundingClientRect().left) / scale + camera),
    }
    paint(false)
    viewport.focus({ preventScroll: true })
    viewport.addEventListener('keydown', keyDown)
    viewport.addEventListener('focusout', focusOut)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('blur', stop)
    window.addEventListener('resize', resize)
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      viewport.removeEventListener('keydown', keyDown)
      viewport.removeEventListener('focusout', focusOut)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', stop)
      window.removeEventListener('resize', resize)
      controlsRef.current = null
      restorePageScroll()
    }
  }, [arrivalJourney, isTerminus, spawn, onExit])

  return (
    <div className="terminus-viewport" style={{ '--station-layout-offset': `${layoutOffset}px` }} ref={viewportRef} tabIndex={0} aria-label={`${stationName}. Use A and D or left and right arrows to walk. ${isTerminus ? 'Walk off the left edge to return to the concourse. ' : ''}When train doors are open, use W or up arrow near a door to board, and S or down arrow to get off.`}
      onPointerOver={isTerminus ? updateTooltip : undefined} onPointerMove={isTerminus ? updateTooltip : undefined} onPointerLeave={isTerminus ? hideTooltip : undefined} onPointerDown={isTerminus ? hideTooltip : undefined}
      onClick={(event) => { if (!mapDialogRef.current?.open && !event.target.closest('button, a') && event.clientY - event.currentTarget.getBoundingClientRect().top >= event.currentTarget.clientHeight * (TERMINUS.warningLineY + TERMINUS.warningLineHeight) / TERMINUS.height) controlsRef.current?.floorClick(event.clientX) }}>
      <div className="terminus-world" ref={worldRef} style={{ width: TERMINUS.width, height: TERMINUS.height }}>
        <TerminusArtwork isTerminus={isTerminus} stationName={stationName} worldWidth={worldWidth} layoutOffset={layoutOffset} />
        {isTerminus && <>
          <PublicationPoster x={48} preview={iticsePoster} pdf={iticsePdf} number={0} label="ITiCSE 2026 poster" />
          <PublicationPoster x={356} preview={qce24Paper} pdf={qce24Pdf} number={1} label="QCE 2024 paper" />
          <PublicationPoster x={1128} preview={qce23Abstract} pdf={qce23Pdf} number={2} label="QCE 2023 abstract" />
          <PublicationPoster x={1436} preview={jeiPaper} pdf={jeiPdf} number={3} label="Journal of Emerging Investigators paper" />
        </>}
        {!isTerminus && <ProjectStationDisplay project={project} onSelectProject={selectProject} canTravel={riderState === 'platform'} detailsOnRight={detailsOnRight} />}
        {!isTerminus && <StationWorkTrain project={project} passengerTrainActive={trainPhase !== 'none' && trainPhase !== 'gone'} trafficRef={workTrainTrafficRef} />}
        {trainTrip && <TerminusTrain key={trainTrip.id} destination={trainTrip.title} carNumber={trainTrip.carNumber} direction={isTerminus && arrivingByTrain ? -1 : trainTrip.direction} arrivalDirection={trainTrip.arrivalDirection ?? trainTrip.direction} controllerRef={trainControllerRef} onPhaseChange={handleTrainPhaseChange} onBoard={(door) => controlsRef.current?.board(door)} boarded={riderState === 'boarded'} arrivalMode={arrivingByTrain} leaveEmpty={arrivingByTrain && riderState === 'platform'} onTransitFrame={handleTransitFrame} />}
        <TerminusPlatform worldWidth={isTerminus ? TERMINUS.width : worldWidth} />
        {isTerminus
          ? <button className="terminus-exit" type="button" onClick={onExit} disabled={riderState !== 'platform'} aria-label="Exit to the concourse">EXIT</button>
          : <button className="terminus-exit station-end-ride" type="button" onClick={() => requestTrain(TERMINUS_DESTINATION, -1)} disabled={riderState !== 'platform' || queuedTripRef.current?.title === TERMINUS_DESTINATION || (!arrivingByTrain && trainTrip?.title === TERMINUS_DESTINATION && trainPhase !== 'gone')} aria-label="Call a train back to the terminus">End Ride</button>}
        <button className="terminus-map-trigger" type="button" onClick={openMap} disabled={riderState !== 'platform'} aria-label="Expand the Project Line map" aria-haspopup="dialog" />
        <div className="station-walker" ref={walkerRef} data-walking="false" data-gait="side" data-facing="right" data-onboard={hasIncomingJourney ? 'true' : 'false'} aria-hidden="true"><span className="station-walker-shadow" /><StationCharacter /></div>
      </div>
      <div className="terminus-controls">
        <div className="station-walk-buttons">
          <button type="button" onClick={() => controlsRef.current?.moveBy(-180)} disabled={riderState !== 'platform'} aria-label="Walk left">←</button>
          <button type="button" onClick={() => controlsRef.current?.moveBy(180)} disabled={riderState !== 'platform'} aria-label="Walk right">→</button>
        </div>
        {trainPhase === 'open' && !arrivingByTrain && riderState === 'platform' && <button className="terminus-board-button" type="button" onClick={() => controlsRef.current?.boardNearest()}>Board train ↑</button>}
        {arrivingByTrain && trainPhase === 'open' && riderState === 'boarded' && <button className="terminus-board-button" type="button" onClick={() => controlsRef.current?.disembark()}>Get off train ↓</button>}
        <p>{riderState === 'boarded' ? `On board · ${trainTrip?.title}` : riderState === 'boarding' ? 'Boarding…' : riderState === 'disembarking' ? 'Stepping off…' : `A D / ← → to walk${isTerminus ? ' · left to concourse' : ''}`}
          {trainPhase === 'open' && !arrivingByTrain && riderState === 'platform' && <span>Click an open door or press W / ↑ nearby to board</span>}
          {arrivingByTrain && trainPhase === 'open' && riderState === 'boarded' && <span>S / ↓ to get off the train</span>}
        </p>
      </div>
      {isTerminus && <div id="terminus-paper-tooltip" className="terminus-paper-tooltip" role="tooltip" ref={tooltipRef} hidden>click the poster to download and view the paper</div>}
      {arrivalNotice && riderState === 'platform' && (
        <div className="terminus-arrival-notice" role="status">
          <span>The train to <strong>{arrivalNotice}</strong> station {!queuedTripRef.current && trainTrip?.title === arrivalNotice && ['stopped', 'opening', 'open'].includes(trainPhase) ? 'has arrived' : 'is arriving'}.</span>
          <button type="button" onClick={() => setArrivalNotice(null)} aria-label="Dismiss arrival notification">×</button>
        </div>
      )}
      <div className="station-transit-fade" ref={transitFadeRef} data-active={arrivingByTrain ? 'true' : 'false'} style={{ opacity: arrivingByTrain ? 1 : 0 }} aria-hidden="true" />
      <dialog className="terminus-map-dialog" ref={mapDialogRef} aria-label="Expanded Project Line map" onClose={restorePageScroll}
        onClick={(event) => { event.stopPropagation(); if (event.target === event.currentTarget) event.currentTarget.close() }}>
        <button className="terminus-map-close" type="button" onClick={() => mapDialogRef.current.close()} aria-label="Close the Project Line map">×</button>
        <div className="terminus-map-canvas">
          <svg viewBox={`534 344 ${mapLayout.width + 12} ${mapLayout.height + 12}`} style={{ minWidth: Math.max(820, mapLayout.width * 1.5) }} role="group" aria-label="Project Line. Select a project title." fontFamily="inherit"><ProjectLineMap interactive onProjectSelect={selectProject} /></svg>
        </div>
      </dialog>
    </div>
  )
}

export default TerminusStation
