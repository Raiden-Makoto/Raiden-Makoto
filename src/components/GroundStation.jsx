import { useCallback, useEffect, useRef, useState } from 'react'
import About from './About'
import StationCharacter from './StationCharacter'
import ConcourseStation from './ConcourseStation'
import TerminusStation from './TerminusStation'
import StationExterior from './StationExterior'
import StationSocialBoards from './StationSocialBoards'
import StationPosts from './StationPosts'
import HangingTV from './HangingTV'
import { advanceExplorer, projectExplorer, unprojectExplorer } from '../utils/stationMovement'
import useStationRoute from '../hooks/useStationRoute'
import { projectStationPath } from '../utils/stationRoutes'
import './GroundStation.css'

const ABOUT_TV_ENABLED = false

function Escalator({ mirrored = false }) {
  return (
    <g transform={mirrored ? 'translate(1200 0) scale(-1 1)' : undefined}>
      <path d="M190 595h95l175-410h-95Z" fill="#18151f" stroke="#6c5b79" strokeWidth="5" />
      <path d="m213 575 169-373h53L267 575Z" fill="#655371" />
      {Array.from({ length: 24 }, (_, index) => {
        const t = index / 23
        return <path key={index} d={`M${213 + t * 169} ${575 - t * 373}h54`} stroke="#b1a1bb" strokeWidth="3" />
      })}
      <path d="m192 578 175-394m-82 395 175-394" stroke="#b994d3" strokeWidth="7" strokeLinecap="round" />
      <path d="M205 595h74" stroke="#b994d3" strokeWidth="7" strokeLinecap="round" />
    </g>
  )
}

function StationArtwork({ outside }) {
  return (
    <svg className="station-artwork" viewBox="0 0 1200 760" preserveAspectRatio="none" role="group" aria-label={outside ? 'Station exterior' : 'Station concourse'}>
      <defs>
        <linearGradient id="station-floor" x2="0" y2="1"><stop stopColor="#39303f" /><stop offset="1" stopColor="#211c2a" /></linearGradient>
      </defs>
      {outside ? (
        <StationExterior />
      ) : (
        <>
          <path fill="#292330" d="M0 0h1200v760H0Z" />
          <path fill="#35303f" d="M130 90h940v240H130Z" />
          <path d="M130 165h940m-940 80h940M280 90v240m160-240v240m320-240v240m160-240v240" stroke="#9c86ad" strokeOpacity="0.12" />
          <path fill="url(#station-floor)" d="M0 330h1200v430H0Z" />
          <path d="M600 295 0 760m600-465L200 760m400-465L400 760m200-465v465m0-465 200 465M600 295l400 465M600 295l600 465" stroke="#84708f" strokeOpacity="0.22" strokeWidth="2" />
          {[350, 385, 430, 490, 570, 670, 750].map((y) => <path key={y} d={`M0 ${y}h1200`} stroke="#84708f" strokeOpacity="0.18" strokeWidth="2" />)}
          <path d="M0 330h1200" stroke="#17121f" strokeWidth="7" />
          <path d="M160 70h880" stroke="#c7acdd" strokeWidth="5" />
          <path fill="#18131f" d="M0 0h1200v65H0Z" />
          <path d="M200 65v265m800-265v265" stroke="#51445f" strokeWidth="28" />
          <HangingTV x={470} y={115} width={260} height={150} ceilingY={65} />
          <Escalator /><Escalator mirrored />
          <g fill="#d3b4e8" fontSize="15" fontFamily="inherit" textAnchor="middle" letterSpacing="2"><text x="410" y="157">↑ PLATFORM</text><text x="790" y="157">PLATFORM ↑</text></g>
          {[70, 1045].map((x) => (
            <g key={x} transform={`translate(${x} 345)`}>
              <rect width="85" height="145" rx="6" fill="#62506e" stroke="#1e1727" strokeWidth="5" />
              <rect width="85" height="25" rx="4" fill="#a878cc" />
              <text x="42" y="17" fill="#fff" fontSize="10" textAnchor="middle" fontFamily="inherit">TICKETS</text>
              <rect x="18" y="42" width="50" height="43" rx="3" fill="#c8c1d0" stroke="#271e32" strokeWidth="4" />
              <path d="M24 103h38m-30 22h24" stroke="#21182b" strokeWidth="6" />
            </g>
          ))}
        </>
      )}
    </svg>
  )
}

function FrontStation({ scene, spawn, onEnter }) {
  const [nearTV, setNearTV] = useState(false)
  const viewportRef = useRef(null)
  const walkerRef = useRef(null)
  const dialogRef = useRef(null)
  const movementRef = useRef(null)
  const openAbout = useCallback(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal()
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current
    const walker = walkerRef.current
    const keys = new Set()
    const phase = scene
    let position = { ...spawn }
    let target = null
    let action = null
    let nearby = false
    let frame = null
    let lastTime = null

    const paint = (walking) => {
      const projected = projectExplorer(position, phase)
      walker.style.left = `${projected.x / 12}%`
      walker.style.top = `${projected.y / 7.6}%`
      walker.style.setProperty('--walker-scale', projected.scale)
      walker.dataset.walking = String(walking)
      const isNear = ABOUT_TV_ENABLED && phase === 'concourse' && position.depth > 0.6 && Math.abs(position.x) < 0.25
      if (isNear !== nearby) { nearby = isNear; setNearTV(isNear) }
    }

    const tick = (time) => {
      const elapsed = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, 0.05)
      lastTime = time
      const direction = {
        x: Number(keys.has('right')) - Number(keys.has('left')),
        depth: Number(keys.has('forward')) - Number(keys.has('back')),
      }
      const previous = position
      const next = advanceExplorer(position, { direction, target, scene: phase }, elapsed)
      position = next.position
      const deltaX = position.x - previous.x
      const deltaDepth = position.depth - previous.depth
      const walking = Math.hypot(deltaX, deltaDepth) > 0
      if (walking) {
        // Use actual displacement for both keyboard and click-to-walk movement.
        // Prefer the depth gait for diagonal movement to avoid pose flicker.
        walker.dataset.gait = Math.abs(deltaDepth) >= Math.abs(deltaX) * 0.9 ? 'depth' : 'side'
      }

      if (next.entered) {
        keys.clear()
        target = null
        action = null
        frame = null
        walker.dataset.walking = 'false'
        onEnter()
        return
      }

      if (next.arrived && target) {
        const arrivedAction = action
        target = null
        action = null
        if (arrivedAction === 'read') openAbout()
      } else if (target && elapsed > 0 && !walking) {
        target = null
        action = null
      }
      paint(walking && !next.arrived)

      if (target || keys.size) frame = window.requestAnimationFrame(tick)
      else { frame = null; lastTime = null; walker.dataset.walking = 'false' }
    }

    const start = () => { if (frame === null) frame = window.requestAnimationFrame(tick) }
    const moveTo = (destination, intent = null) => {
      keys.clear()
      target = destination
      action = intent
      viewport.focus({ preventScroll: true })
      start()
    }
    const stop = () => {
      keys.clear()
      target = null
      action = null
      walker.dataset.walking = 'false'
    }
    const directionForKey = (key) => ({ w: 'forward', arrowup: 'forward', s: 'back', arrowdown: 'back', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right' })[key]
    const keyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const key = event.key.toLowerCase()
      const direction = directionForKey(key)
      if (direction) {
        event.preventDefault()
        target = null
        action = null
        keys.add(direction)
        start()
      } else if (key === 'e' && nearby) { event.preventDefault(); stop(); openAbout() }
    }
    const keyUp = (event) => keys.delete(directionForKey(event.key.toLowerCase()))
    const focusOut = (event) => { if (!viewport.contains(event.relatedTarget)) stop() }

    movementRef.current = {
      enter: () => moveTo({ x: 0, depth: 0.94 }),
      read: () => nearby ? openAbout() : moveTo({ x: 0, depth: 0.73 }, 'read'),
      moveBy: (x, depth) => moveTo({ x: position.x + x, depth: position.depth + depth }),
      floorClick: (clientX, clientY) => {
        const bounds = viewport.getBoundingClientRect()
        moveTo(unprojectExplorer((clientX - bounds.left) / bounds.width * 1200, (clientY - bounds.top) / bounds.height * 760, phase))
      },
    }
    paint(false)
    if (document.activeElement === document.body) viewport.focus({ preventScroll: true })
    viewport.addEventListener('keydown', keyDown)
    viewport.addEventListener('focusout', focusOut)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('blur', stop)
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      viewport.removeEventListener('keydown', keyDown)
      viewport.removeEventListener('focusout', focusOut)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', stop)
      movementRef.current = null
    }
  }, [scene, spawn, onEnter, openAbout])

  const outside = scene === 'entrance'
  return (
    <>
      <div className="station-front-view" ref={viewportRef} data-scene={scene} tabIndex={0}
        aria-label="Front-facing station. W or up arrow walks forward. A and D or left and right arrows move sideways. S or down arrow walks back."
        aria-describedby="station-controls-help"
        onClick={(event) => {
          if (!event.target.closest('button, a')) movementRef.current?.floorClick(event.clientX, event.clientY)
        }}>
        <StationArtwork outside={outside} />
        <div className="station-location"><span className="station-route-badge">M</span><div><strong>CUI STATION</strong><span>{outside ? 'STREET ENTRANCE' : 'GROUND FLOOR · CONCOURSE'}</span></div></div>
        {outside ? (
          <>
            <div className="station-facade-name"><span className="station-transit-logo">M</span><span className="station-facade-title">Cui Station</span></div>
            <StationSocialBoards />
            <StationPosts />
            <button className="station-entrance-trigger" type="button" onClick={() => movementRef.current?.enter()} aria-label="Walk forward through the entrance" />
          </>
        ) : ABOUT_TV_ENABLED ? (
          <>
            <button className="station-concourse-tv" type="button" onClick={() => movementRef.current?.read()} aria-label="Read About Me on the TV">
              <span className="station-tv-label">STATION INFORMATION <i /></span>
              <span className="station-tv-heading">Hi, I’m Max</span>
              <span className="station-tv-education">{import.meta.env.VITE_EDUCATION}</span>
              <span className="station-tv-bio">{import.meta.env.VITE_ABOUT_ME}</span>
              <span className="station-tv-read">ABOUT ME · READ ↗</span>
            </button>
          </>
        ) : null}
        <div className="station-walker" ref={walkerRef} data-walking="false" data-gait="depth" aria-hidden="true"><span className="station-walker-shadow" /><StationCharacter /></div>
        {outside && <div className="station-stage-hint">Walk forward into the station</div>}
        <div className="station-hud">
          <div className="station-walk-buttons" aria-label="Walking controls">
            <button type="button" onClick={() => movementRef.current?.moveBy(-0.25, 0)} aria-label="Move left">←</button>
            <button type="button" onClick={() => movementRef.current?.moveBy(0, 0.25)} aria-label="Walk forward">↑</button>
            <button type="button" onClick={() => movementRef.current?.moveBy(0, -0.25)} aria-label="Walk back">↓</button>
            <button type="button" onClick={() => movementRef.current?.moveBy(0.25, 0)} aria-label="Move right">→</button>
          </div>
          <p id="station-controls-help">W / ↑ forward · A D / ← → sideways · S / ↓ back<span>Tap the floor to move</span></p>
          {nearTV && <button className="station-read-prompt" type="button" onClick={openAbout}>Read TV <kbd>E</kbd></button>}
        </div>
      </div>
      <dialog className="station-about-dialog" ref={dialogRef} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }} aria-label="About Max">
        <button className="station-dialog-close" type="button" onClick={() => dialogRef.current.close()} aria-label="Close About Me">×</button>
        <div className="station-dialog-kicker">CUI STATION / INFORMATION</div>
        <About id="station-about" />
      </dialog>
    </>
  )
}

function GroundStation() {
  const { route, navigate, backToEntrance, journey, locationKey } = useStationRoute()
  const enterConcourse = useCallback(() => navigate('concourse'), [navigate])
  const exitConcourse = useCallback((direction) => {
    if (direction === 'left') backToEntrance()
    else navigate('terminus')
  }, [navigate, backToEntrance])
  const exitTerminus = useCallback(() => navigate('concourse'), [navigate])
  const travelToProject = useCallback((nextJourney) => {
    navigate(projectStationPath({ title: nextJourney.destination }), false, { stationJourney: nextJourney })
  }, [navigate])

  return (
    <section id="home" className="ground-station" aria-label="Explore the station">
      {route.scene === 'terminus' || route.scene === 'station'
        ? <TerminusStation key={locationKey} spawn={route.spawn} onExit={route.scene === 'terminus' ? exitTerminus : undefined} variant={route.scene} stationName={route.stationName} project={route.project} arrivalJourney={journey} onTravel={travelToProject} />
        : route.scene === 'concourse'
        ? <ConcourseStation spawn={route.spawn} onExit={exitConcourse} />
        : <FrontStation key={route.scene} scene={route.scene} spawn={route.spawn} onEnter={enterConcourse} />}
    </section>
  )
}

export default GroundStation
