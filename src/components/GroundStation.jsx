import { useCallback, useEffect, useRef } from 'react'
import StationCharacter from './StationCharacter'
import ConcourseStation from './ConcourseStation'
import TerminusStation from './TerminusStation'
import StationExterior from './StationExterior'
import StationSocialBoards from './StationSocialBoards'
import StationPosts from './StationPosts'
import { advanceExplorer, projectExplorer, unprojectExplorer } from '../utils/stationMovement'
import useStationRoute from '../hooks/useStationRoute'
import { journeyStationPath } from '../utils/stationRoutes'
import './GroundStation.css'

function FrontStation({ spawn, onEnter }) {
  const viewportRef = useRef(null)
  const walkerRef = useRef(null)
  const movementRef = useRef(null)
  useEffect(() => {
    const viewport = viewportRef.current
    const walker = walkerRef.current
    const keys = new Set()
    let position = { ...spawn }
    let target = null
    let frame = null
    let lastTime = null

    const paint = (walking) => {
      const projected = projectExplorer(position)
      walker.style.left = `${projected.x / 12}%`
      walker.style.top = `${projected.y / 7.6}%`
      walker.style.setProperty('--walker-scale', projected.scale)
      walker.dataset.walking = String(walking)
    }

    const tick = (time) => {
      const elapsed = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, 0.05)
      lastTime = time
      const direction = {
        x: Number(keys.has('right')) - Number(keys.has('left')),
        depth: Number(keys.has('forward')) - Number(keys.has('back')),
      }
      const previous = position
      const next = advanceExplorer(position, { direction, target }, elapsed)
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
        frame = null
        walker.dataset.walking = 'false'
        onEnter()
        return
      }

      if (next.arrived && target) {
        target = null
      } else if (target && elapsed > 0 && !walking) {
        target = null
      }
      paint(walking && !next.arrived)

      if (target || keys.size) frame = window.requestAnimationFrame(tick)
      else { frame = null; lastTime = null; walker.dataset.walking = 'false' }
    }

    const start = () => { if (frame === null) frame = window.requestAnimationFrame(tick) }
    const moveTo = (destination) => {
      keys.clear()
      target = destination
      viewport.focus({ preventScroll: true })
      start()
    }
    const stop = () => {
      keys.clear()
      target = null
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
        keys.add(direction)
        start()
      }
    }
    const keyUp = (event) => keys.delete(directionForKey(event.key.toLowerCase()))
    const focusOut = (event) => { if (!viewport.contains(event.relatedTarget)) stop() }

    movementRef.current = {
      enter: () => moveTo({ x: 0, depth: 0.94 }),
      moveBy: (x, depth) => moveTo({ x: position.x + x, depth: position.depth + depth }),
      floorClick: (clientX, clientY) => {
        const bounds = viewport.getBoundingClientRect()
        moveTo(unprojectExplorer((clientX - bounds.left) / bounds.width * 1200, (clientY - bounds.top) / bounds.height * 760))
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
  }, [spawn, onEnter])

  return (
    <div className="station-front-view" ref={viewportRef} data-scene="entrance" tabIndex={0}
      aria-label="Front-facing station. W or up arrow walks forward. A and D or left and right arrows move sideways. S or down arrow walks back."
      aria-describedby="station-controls-help"
      onClick={(event) => {
        if (!event.target.closest('button, a')) movementRef.current?.floorClick(event.clientX, event.clientY)
      }}>
      <svg className="station-artwork" viewBox="0 0 1200 760" preserveAspectRatio="none" role="group" aria-label="Station exterior"><StationExterior /></svg>
      <div className="station-location"><span className="station-route-badge">M</span><div><strong>CUI STATION</strong><span>STREET ENTRANCE</span></div></div>
      <div className="station-facade-name"><span className="station-transit-logo">M</span><span className="station-facade-title">Cui Station</span></div>
      <StationSocialBoards />
      <StationPosts />
      <button className="station-entrance-trigger" type="button" onClick={() => movementRef.current?.enter()} aria-label="Walk forward through the entrance" />
      <div className="station-walker" ref={walkerRef} data-walking="false" data-gait="depth" aria-hidden="true"><span className="station-walker-shadow" /><StationCharacter /></div>
      <div className="station-stage-hint">Walk forward into the station</div>
      <div className="station-hud">
        <div className="station-walk-buttons" aria-label="Walking controls">
          <button type="button" onClick={() => movementRef.current?.moveBy(-0.25, 0)} aria-label="Move left">←</button>
          <button type="button" onClick={() => movementRef.current?.moveBy(0, 0.25)} aria-label="Walk forward">↑</button>
          <button type="button" onClick={() => movementRef.current?.moveBy(0, -0.25)} aria-label="Walk back">↓</button>
          <button type="button" onClick={() => movementRef.current?.moveBy(0.25, 0)} aria-label="Move right">→</button>
        </div>
        <p id="station-controls-help">W / ↑ forward · A D / ← → sideways · S / ↓ back<span>Tap the floor to move</span></p>
      </div>
    </div>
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
    navigate(journeyStationPath(nextJourney), false, { stationJourney: nextJourney })
  }, [navigate])

  return (
    <section id="home" className="ground-station" aria-label="Explore the station">
      {route.scene === 'terminus' || route.scene === 'station'
        ? <TerminusStation key={locationKey} spawn={route.spawn} onExit={route.scene === 'terminus' ? exitTerminus : undefined} variant={route.scene} stationName={route.stationName} project={route.project} arrivalJourney={journey} onTravel={travelToProject} />
        : route.scene === 'concourse'
        ? <ConcourseStation spawn={route.spawn} onExit={exitConcourse} />
        : <FrontStation key={route.scene} spawn={route.spawn} onEnter={enterConcourse} />}
    </section>
  )
}

export default GroundStation
