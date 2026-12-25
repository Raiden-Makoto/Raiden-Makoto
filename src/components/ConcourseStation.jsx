import { memo, useEffect, useRef } from 'react'
import Skills from './Skills'
import StationCharacter from './StationCharacter'
import useLocalTime from '../hooks/useLocalTime'
import { CONCOURSE, concourseCamera, stairRailingPost, stepConcourseWalk } from '../utils/concourseMovement'
import { frameElapsed } from '../utils/frameClock'
import './ConcourseStation.css'

function ConcourseAboutScreen() {
  const time = useLocalTime()
  return (
    <section className="concourse-about-screen" aria-label="About Max">
      <span className="concourse-screen-header"><span>STATION INFORMATION / ABOUT ME</span><time dateTime={time}>{time}</time></span>
      <span className="concourse-screen-name">Hi, I’m Max</span>
      <span className="concourse-screen-education">{import.meta.env.VITE_EDUCATION}</span>
      <span className="concourse-screen-bio">{import.meta.env.VITE_ABOUT_ME}</span>
    </section>
  )
}

const ConcourseArtwork = memo(function ConcourseArtwork() {
  const run = (CONCOURSE.stairEnd.x - CONCOURSE.stairStart.x) / CONCOURSE.stairCount
  const rise = (CONCOURSE.stairStart.y - CONCOURSE.stairEnd.y) / CONCOURSE.stairCount
  const steps = Array.from({ length: CONCOURSE.stairCount }, () => `h${run}v${-rise}`).join(' ')
  const floorEdge = `M0 ${CONCOURSE.floorY}H${CONCOURSE.stairStart.x} ${steps}H${CONCOURSE.width}`
  const handrail = `M${CONCOURSE.stairStart.x - 80} ${CONCOURSE.stairStart.y - CONCOURSE.railingHeight}H${CONCOURSE.stairStart.x}L${CONCOURSE.stairEnd.x} ${CONCOURSE.stairEnd.y - CONCOURSE.railingHeight}H${CONCOURSE.stairEnd.x + 160}`
  return (
    <svg className="concourse-artwork" viewBox={`0 0 ${CONCOURSE.width} ${CONCOURSE.height}`} aria-hidden="true">
      <defs>
        <pattern id="concourse-wall-tiles" width="100" height="75" patternUnits="userSpaceOnUse"><path d="M0 0h100v75H0Z" fill="#aaa3b1" stroke="#928799" strokeWidth="1" /><path d="M3 3h94" stroke="#d6cedd" strokeOpacity="0.35" /></pattern>
        <linearGradient id="concourse-metal"><stop stopColor="#756b80" /><stop offset="0.4" stopColor="#d0c8d7" /><stop offset="1" stopColor="#8d8197" /></linearGradient>
      </defs>
      <path d={`M0 0h${CONCOURSE.width}v${CONCOURSE.height}H0Z`} fill="url(#concourse-wall-tiles)" />
      <path d={`${floorEdge}V${CONCOURSE.height}H0Z`} fill="#51445c" />
      <path d={floorEdge} fill="none" stroke="#c7bbd2" strokeWidth="5" />
      <path d={`M0 ${CONCOURSE.floorY + 60}H${CONCOURSE.stairStart.x - 10}M${CONCOURSE.stairEnd.x + 60} ${CONCOURSE.stairEnd.y + 60}H${CONCOURSE.width}`} stroke="#302637" strokeWidth="3" />
      <path d={`M18 0V${CONCOURSE.floorY}M${CONCOURSE.width - 90} 0V${CONCOURSE.stairEnd.y}`} stroke="url(#concourse-metal)" strokeWidth="34" />
      <path d="M260 608v92m390-92v92" stroke="#63546e" strokeWidth="11" />
      <path d="M245 608h30m360 0h30" stroke="#d8cedf" strokeWidth="8" />

      <g transform="translate(510 1110)">
        <rect width="132" height="210" rx="7" fill="url(#concourse-metal)" stroke="#51425e" strokeWidth="6" />
        <path d="M0 0h132v30H0Z" fill="#624478" />
        <text x="66" y="20" textAnchor="middle" fill="#eee4f6" fontFamily="inherit" fontSize="12">VENDING</text>
        <rect x="12" y="42" width="76" height="120" rx="3" fill="#302638" stroke="#9685a4" strokeWidth="3" />
        {[0, 1, 2].map((row) => [0, 1, 2].map((column) => <rect key={`${row}-${column}`} x={20 + column * 20} y={52 + row * 34} width="12" height="24" rx="2" fill={column === 1 ? '#b99acb' : '#d6cddd'} />))}
        <path d="M100 55h18v22h-18Zm-1 40h20v5H99Z" fill="#695478" />
        <rect x="24" y="178" width="65" height="16" rx="3" fill="#352a3e" />
      </g>
      <g transform="translate(900 1105) scale(0.82)">
        <rect width="275" height="76" rx="3" fill="#50375f" stroke="#b3a0be" strokeWidth="4" />
        <text x="137.5" y="49" textAnchor="middle" fill="#f1e5fa" fontFamily="inherit" fontSize="26">TO TRAINS →</text>
      </g>
      {Array.from({ length: 15 }, (_, index) => {
        const post = stairRailingPost(index / 14)
        return <path key={index} d={`M${post.x} ${post.top}V${post.bottom}`} stroke="#a395b1" strokeWidth="6" />
      })}
      <path d={handrail} fill="none" stroke="#4e3a5d" strokeWidth="12" strokeLinecap="round" />
      <path d={handrail} transform="translate(0 -3)" fill="none" stroke="#c2a0db" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
})

function ConcourseStation({ spawn, onExit }) {
  const viewportRef = useRef(null)
  const worldRef = useRef(null)
  const walkerRef = useRef(null)
  const controlsRef = useRef(null)

  useEffect(() => {
    const viewport = viewportRef.current
    const world = worldRef.current
    const walker = walkerRef.current
    const keys = new Set()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const rightKeys = ['d', 'arrowright', 'w', 'arrowup']
    const leftKeys = ['a', 'arrowleft', 's', 'arrowdown']
    let position = { ...spawn }
    let target = null
    let scale = viewport.clientHeight / 760
    let visibleWidth = viewport.clientWidth / scale
    let camera = concourseCamera(position, visibleWidth, 760)
    let frame = null
    let lastTime = null
    let startedAt = null
    let paintedWorldTransform = null
    let paintedWalkerTransform = null
    let paintedWalking = null
    let paintedFacing = null

    const paint = (walking, direction = 0) => {
      const worldTransform = `translate3d(${-camera.x * scale}px, ${-camera.y * scale}px, 0) scale(${scale})`
      if (worldTransform !== paintedWorldTransform) {
        world.style.transform = worldTransform
        paintedWorldTransform = worldTransform
      }
      const walkerTransform = `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -100%)`
      if (walkerTransform !== paintedWalkerTransform) {
        walker.style.transform = walkerTransform
        paintedWalkerTransform = walkerTransform
      }
      const nextWalking = String(walking)
      if (nextWalking !== paintedWalking) {
        walker.dataset.walking = nextWalking
        paintedWalking = nextWalking
      }
      if (direction) {
        const nextFacing = direction < 0 ? 'left' : 'right'
        if (nextFacing !== paintedFacing) {
          walker.dataset.facing = nextFacing
          paintedFacing = nextFacing
        }
      }
    }

    const tick = (time) => {
      const elapsed = frameElapsed(time, lastTime, startedAt)
      startedAt = null
      lastTime = time
      const direction = Number(rightKeys.some((key) => keys.has(key))) - Number(leftKeys.some((key) => keys.has(key)))
      const next = stepConcourseWalk(position.x, { direction, target }, elapsed)
      const walking = next.x !== position.x
      const heading = Math.sign(next.x - position.x)
      position = { x: next.x, y: next.y }
      if (next.exited) {
        keys.clear()
        target = null
        frame = null
        startedAt = null
        lastTime = null
        if (paintedWalking !== 'false') {
          walker.dataset.walking = 'false'
          paintedWalking = 'false'
        }
        onExit(next.exitDirection)
        return
      }
      if (next.arrived) target = null

      const desired = concourseCamera(position, visibleWidth, 760)
      const blend = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed * 4)
      camera.x += (desired.x - camera.x) * blend
      camera.y += (desired.y - camera.y) * blend
      if (Math.abs(desired.x - camera.x) < 0.15) camera.x = desired.x
      if (Math.abs(desired.y - camera.y) < 0.15) camera.y = desired.y
      paint(walking, heading)
      if (target !== null || keys.size || camera.x !== desired.x || camera.y !== desired.y) {
        frame = window.requestAnimationFrame(tick)
      } else {
        frame = null
        startedAt = null
        lastTime = null
        if (paintedWalking !== 'false') {
          walker.dataset.walking = 'false'
          paintedWalking = 'false'
        }
      }
    }

    const start = () => {
      if (frame === null) {
        startedAt = performance.now()
        frame = window.requestAnimationFrame(tick)
      }
    }
    const moveTo = (x) => {
      keys.clear()
      target = x <= 25 ? -CONCOURSE.exitMargin
        : x >= CONCOURSE.width - 25 ? CONCOURSE.width + CONCOURSE.exitMargin
          : x
      viewport.focus({ preventScroll: true })
      start()
    }
    const stopWalking = () => {
      keys.clear()
      target = null
      if (paintedWalking !== 'false') {
        walker.dataset.walking = 'false'
        paintedWalking = 'false'
      }
    }
    const keyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const key = event.key.toLowerCase()
      if (rightKeys.includes(key) || leftKeys.includes(key)) {
        event.preventDefault()
        if (event.repeat && keys.has(key)) return
        target = null
        keys.add(key)
        start()
      } else if (key === ' ' && event.target === viewport) { event.preventDefault(); stopWalking() }
    }
    const keyUp = (event) => keys.delete(event.key.toLowerCase())
    const focusOut = (event) => { if (!viewport.contains(event.relatedTarget)) stopWalking() }
    const resize = () => {
      scale = viewport.clientHeight / 760
      visibleWidth = viewport.clientWidth / scale
      camera = concourseCamera(position, visibleWidth, 760)
      paint(frame !== null)
    }
    const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null
    resizeObserver?.observe(viewport)

    controlsRef.current = {
      moveBy: (distance) => moveTo(position.x + distance),
      floorClick: (clientX) => moveTo((clientX - viewport.getBoundingClientRect().left) / scale + camera.x),
    }
    paint(false)
    viewport.focus({ preventScroll: true })
    viewport.addEventListener('keydown', keyDown)
    viewport.addEventListener('focusout', focusOut)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('blur', stopWalking)
    window.addEventListener('resize', resize)
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      viewport.removeEventListener('keydown', keyDown)
      viewport.removeEventListener('focusout', focusOut)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', stopWalking)
      window.removeEventListener('resize', resize)
      resizeObserver?.disconnect()
      controlsRef.current = null
    }
  }, [spawn, onExit])

  return (
    <>
      <div className="concourse-viewport" ref={viewportRef} tabIndex={0} aria-label="Concourse. Use arrow keys or WASD to walk up and down the stairs. Release the keys to stop."
        onClick={(event) => { if (!event.target.closest('button, a, .concourse-posters, .concourse-about-screen, .concourse-portrait')) controlsRef.current?.floorClick(event.clientX) }}>
        <div className="concourse-world" ref={worldRef} style={{ width: CONCOURSE.width, height: CONCOURSE.height }}>
          <ConcourseArtwork />
          <ConcourseAboutScreen />
          <figure className="concourse-portrait">
            <img src="/headshot.png" alt="Max Cui" decoding="async" />
          </figure>
          <Skills />
          <div className="station-walker" ref={walkerRef} data-walking="false" data-gait="side" data-facing="right" aria-hidden="true"><span className="station-walker-shadow" /><StationCharacter /></div>
        </div>
        <div className="concourse-location"><span>M</span><div>CUI STATION<small>CONCOURSE / 01</small></div></div>
        <div className="concourse-controls">
          <div className="station-walk-buttons">
            <button type="button" onClick={() => controlsRef.current?.moveBy(-180)} aria-label="Walk left or down the stairs">←</button>
            <button type="button" onClick={() => controlsRef.current?.moveBy(180)} aria-label="Walk right or up the stairs">→</button>
          </div>
          <p>Arrow keys / WASD to walk · release to stop · tap the floor to move</p>
        </div>
      </div>
    </>
  )
}

export default ConcourseStation
