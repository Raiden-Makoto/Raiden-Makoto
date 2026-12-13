import { useEffect, useRef } from 'react'
import StationCharacter from './StationCharacter'
import iticsePoster from '../assets/pubs/previews/ITiCSE_2026_Poster_653.png'
import qce24Paper from '../assets/pubs/previews/QCE24Paper.png'
import qce23Abstract from '../assets/pubs/previews/QCE23Abstract.png'
import jeiPaper from '../assets/pubs/previews/JEIPaper.png'
import iticsePdf from '../assets/pubs/ITiCSE_2026_Poster_653.pdf'
import qce24Pdf from '../assets/pubs/QCE24Paper.pdf'
import qce23Pdf from '../assets/pubs/QCE23Abstract.pdf'
import jeiPdf from '../assets/pubs/JEIPaper.pdf'
import { projects } from '../data/projects'
import { TERMINUS, stepTerminusWalk, terminusCamera } from '../utils/terminusMovement'
import './TerminusStation.css'

const orderedProjects = [...projects].sort((a, b) => (a.releaseDate || '').localeCompare(b.releaseDate || ''))

function PublicationPoster({ x, preview, pdf, number, label }) {
  return (
    <foreignObject x={x} y="232" width="220" height="316">
      <a className="terminus-publication" href={pdf} download={`publications${number}.pdf`} aria-label={`Download ${label}`} aria-describedby="terminus-paper-tooltip">
        <img src={preview} alt={`${label}, first page`} draggable="false" />
      </a>
    </foreignObject>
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

function TerminusArtwork() {
  return (
    <svg className="terminus-artwork" viewBox={`0 0 ${TERMINUS.width} ${TERMINUS.height}`} preserveAspectRatio="none" role="group" aria-label="Cui Station terminus, with two publication posters on each side of a smaller Project Line map and a yellow platform edge line.">
      <defs>
        <pattern id="terminus-wall" width="100" height="75" patternUnits="userSpaceOnUse">
          <rect width="100" height="75" fill="#b5afb9" stroke="#9a909f" />
          <path d="M3 3h94" stroke="#e3dce8" strokeOpacity="0.45" />
        </pattern>
        <pattern id="terminus-yellow-edge" width="12" height="14" patternUnits="userSpaceOnUse">
          <rect width="12" height="14" fill="#ebc347" />
          <circle cx="3" cy="4" r="1.3" fill="#ad8725" />
          <circle cx="9" cy="11" r="1.3" fill="#ad8725" />
        </pattern>
        <linearGradient id="terminus-metal"><stop stopColor="#746c7c" /><stop offset="0.35" stopColor="#ded8e3" /><stop offset="0.6" stopColor="#b7aebf" /><stop offset="1" stopColor="#716579" /></linearGradient>
        <linearGradient id="terminus-floor" x2="0" y2="1"><stop stopColor="#82748d" /><stop offset="1" stopColor="#5a4b65" /></linearGradient>
      </defs>
      <path d={`M0 0h${TERMINUS.width}v780H0Z`} fill="url(#terminus-wall)" />
      <path d={`M0 0h${TERMINUS.width}v36H0Z`} fill="#5b4b66" />
      <path d={`M0 36h${TERMINUS.width}M0 45h${TERMINUS.width}`} stroke="#cec3d6" strokeWidth="3" />
      <g transform="translate(52 0)">
        <path d="M620 36v74m360-74v74" stroke="#73617e" strokeWidth="7" />
        <rect x="570" y="110" width="460" height="68" rx="3" fill="#453050" stroke="url(#terminus-metal)" strokeWidth="6" />
        <path d="M578 118h52v52h-52Z" fill="#a878cc" />
        <path d="M578 118h15v52h-15Z" fill="#76528e" />
        <text x="604" y="154" textAnchor="middle" fill="#f5edf9" fontSize="29">M</text>
        <text x="825" y="146" textAnchor="middle" fill="#f5edf9" fontSize="30">Cui Station</text>
        <text x="825" y="165" textAnchor="middle" fill="#c8afd9" fontSize="9" letterSpacing="3">TERMINUS</text>
      </g>

      <PublicationPoster x={48} preview={iticsePoster} pdf={iticsePdf} number={0} label="ITiCSE 2026 poster" />
      <PlatformDangerSign x={278} />
      <PublicationPoster x={356} preview={qce24Paper} pdf={qce24Pdf} number={1} label="QCE 2024 paper" />

      <g transform="translate(52 -70)" aria-label="Static Project Line map">
        <rect x="540" y="350" width="520" height="220" rx="3" fill="url(#terminus-metal)" stroke="#75657f" strokeWidth="4" />
        <rect x="550" y="360" width="500" height="200" fill="#f0ebf3" />
        <text x="567" y="385" fill="#624478" fontSize="14" letterSpacing="2">PROJECT LINE</text>
        <path d="M570 518h416" stroke="#9862bd" strokeWidth="7" strokeLinecap="round" />
        <path d="M986 518h42" stroke="#ad8ec2" strokeWidth="5" strokeDasharray="6 6" />
        {orderedProjects.map((project, index) => {
          const x = 575 + index * 78
          return (
            <g key={project.title}>
              <circle cx={x} cy="518" r="7" fill="#f5eff9" stroke="#9862bd" strokeWidth="3" />
              <text transform={`translate(${x + 3} 499) rotate(-45)`} fill="#493156" fontSize="10.8" fontWeight="700">{project.title}</text>
            </g>
          )
        })}
      </g>

      <PublicationPoster x={1128} preview={qce23Abstract} pdf={qce23Pdf} number={2} label="QCE 2023 abstract" />
      <PlatformDangerSign x={1358} />
      <PublicationPoster x={1436} preview={jeiPaper} pdf={jeiPdf} number={3} label="Journal of Emerging Investigators paper" />

      <rect y={TERMINUS.wallBottom} width={TERMINUS.width} height={TERMINUS.platformEdgeY - TERMINUS.wallBottom} fill="#211c2a" />
      <path d={`M0 ${TERMINUS.wallBottom}h${TERMINUS.width}`} stroke="#74657e" strokeWidth="3" />
      <rect y={TERMINUS.platformEdgeY} width={TERMINUS.width} height={TERMINUS.height - TERMINUS.platformEdgeY} fill="url(#terminus-floor)" />
      <path d={`M0 700h${TERMINUS.width}M0 740h${TERMINUS.width}M0 779h${TERMINUS.width}`} stroke="#483950" strokeWidth="2" />
      {Array.from({ length: 13 }, (_, index) => <path key={index} d={`M${index * 140 - 40} ${TERMINUS.platformEdgeY}l-70 ${TERMINUS.height - TERMINUS.platformEdgeY}`} stroke="#483950" strokeWidth="2" />)}
      <rect y={TERMINUS.warningLineY} width={TERMINUS.width} height={TERMINUS.warningLineHeight} fill="url(#terminus-yellow-edge)" />
      <path d={`M0 ${TERMINUS.warningLineY + TERMINUS.warningLineHeight + 1}h${TERMINUS.width}`} stroke="#35273e" strokeWidth="2" />
      <path d={`M${TERMINUS.width - 30} 45V${TERMINUS.wallBottom}`} stroke="url(#terminus-metal)" strokeWidth="25" />
      <path d={`M${TERMINUS.width - 12} 45V${TERMINUS.wallBottom}`} stroke="#706078" strokeWidth="5" />
    </svg>
  )
}

function TerminusStation({ spawn, onExit }) {
  const viewportRef = useRef(null)
  const worldRef = useRef(null)
  const walkerRef = useRef(null)
  const controlsRef = useRef(null)
  const tooltipRef = useRef(null)

  const hideTooltip = () => { if (tooltipRef.current) tooltipRef.current.hidden = true }
  const updateTooltip = (event) => {
    const tooltip = tooltipRef.current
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

  useEffect(() => {
    const viewport = viewportRef.current
    const world = worldRef.current
    const walker = walkerRef.current
    const keys = new Set()
    const leftKeys = ['a', 'arrowleft']
    const rightKeys = ['d', 'arrowright']
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let x = spawn.x
    let target = null
    let scale = viewport.clientHeight / TERMINUS.height
    let width = Math.max(TERMINUS.width, viewport.clientWidth / scale)
    let camera = terminusCamera(x, viewport.clientWidth / scale, width)
    let frame = null
    let lastTime = null

    const paint = (walking, heading = 0) => {
      world.style.width = `${width}px`
      world.style.transform = `translateX(${-camera * scale}px) scale(${scale})`
      walker.style.left = `${x}px`
      walker.style.top = `${TERMINUS.floorY}px`
      walker.dataset.walking = String(walking)
      if (heading) walker.dataset.facing = heading < 0 ? 'left' : 'right'
    }
    const tick = (time) => {
      const elapsed = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, 0.05)
      lastTime = time
      const direction = Number(rightKeys.some((key) => keys.has(key))) - Number(leftKeys.some((key) => keys.has(key)))
      const next = stepTerminusWalk(x, { direction, target, width }, elapsed)
      const heading = Math.sign(next.x - x)
      x = next.x
      if (next.exited) { frame = null; onExit(); return }
      if (next.arrived) target = null
      const desired = terminusCamera(x, viewport.clientWidth / scale, width)
      camera += (desired - camera) * (reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed * 4))
      if (Math.abs(desired - camera) < 0.15) camera = desired
      paint(heading !== 0, heading)
      if (keys.size || target !== null || camera !== desired) frame = window.requestAnimationFrame(tick)
      else { frame = null; lastTime = null; walker.dataset.walking = 'false' }
    }
    const start = () => { if (frame === null) frame = window.requestAnimationFrame(tick) }
    const moveTo = (destination) => {
      keys.clear()
      target = destination <= 25 ? -TERMINUS.exitMargin : destination
      viewport.focus({ preventScroll: true })
      start()
    }
    const stop = () => { keys.clear(); target = null; walker.dataset.walking = 'false'; hideTooltip() }
    const keyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const key = event.key.toLowerCase()
      if (leftKeys.includes(key) || rightKeys.includes(key)) {
        event.preventDefault()
        hideTooltip()
        keys.add(key)
        target = null
        start()
      } else if (key === ' ' && event.target === viewport) { event.preventDefault(); stop() }
    }
    const keyUp = (event) => keys.delete(event.key.toLowerCase())
    const focusOut = (event) => { if (!viewport.contains(event.relatedTarget)) stop() }
    const resize = () => {
      scale = viewport.clientHeight / TERMINUS.height
      width = Math.max(TERMINUS.width, viewport.clientWidth / scale)
      x = Math.min(x, width - TERMINUS.wallInset)
      camera = terminusCamera(x, viewport.clientWidth / scale, width)
      paint(false)
    }
    controlsRef.current = {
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
    }
  }, [spawn, onExit])

  return (
    <div className="terminus-viewport" ref={viewportRef} tabIndex={0} aria-label="Terminus. Use A and D or left and right arrows to walk. Walk off the left edge to return to the concourse."
      onPointerOver={updateTooltip} onPointerMove={updateTooltip} onPointerLeave={hideTooltip} onPointerDown={hideTooltip}
      onClick={(event) => { if (!event.target.closest('button, a') && event.clientY - event.currentTarget.getBoundingClientRect().top >= event.currentTarget.clientHeight * (TERMINUS.warningLineY + TERMINUS.warningLineHeight) / TERMINUS.height) controlsRef.current?.floorClick(event.clientX) }}>
      <div className="terminus-world" ref={worldRef} style={{ width: TERMINUS.width, height: TERMINUS.height }}>
        <TerminusArtwork />
        <button className="terminus-exit" type="button" onClick={onExit} aria-label="Exit to the concourse">EXIT</button>
        <div className="station-walker" ref={walkerRef} data-walking="false" data-gait="side" data-facing="right" aria-hidden="true"><span className="station-walker-shadow" /><StationCharacter /></div>
      </div>
      <div className="terminus-controls">
        <div className="station-walk-buttons">
          <button type="button" onClick={() => controlsRef.current?.moveBy(-180)} aria-label="Walk left">←</button>
          <button type="button" onClick={() => controlsRef.current?.moveBy(180)} aria-label="Walk right">→</button>
        </div>
        <p>A D / ← → to walk · left to concourse</p>
      </div>
      <div id="terminus-paper-tooltip" className="terminus-paper-tooltip" role="tooltip" ref={tooltipRef} hidden>click the poster to download and view the paper</div>
    </div>
  )
}

export default TerminusStation
