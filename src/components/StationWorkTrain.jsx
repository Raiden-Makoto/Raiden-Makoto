import { useEffect, useRef } from 'react'
import { isProjectUpcoming } from '../utils/projectDates'
import { createWorkTrainTraffic, WORK_TRAIN, workTrainX } from '../utils/workTrain'
import { createWorkTrainAudio } from '../utils/workTrainAudio'
import hornUrl from '../assets/sounds/K5LA.mp3'
import bellUrl from '../assets/sounds/EBell.mp3'
import './StationWorkTrain.css'

const nextStationDirections = new Map()

function StationWorkTrain({ project, passengerTrainActive, trafficRef }) {
  const elementRef = useRef(null)
  const artworkRef = useRef(null)
  const labelsRef = useRef(null)
  const busyRef = useRef(passengerTrainActive)

  useEffect(() => {
    if (!isProjectUpcoming(project)) return
    const element = elementRef.current
    const artwork = artworkRef.current
    let animation = null
    let passDirection = 1
    let passStartX = 0
    let width = element.parentElement.clientWidth
    let active = true
    let entryTimer = null
    let exitTimer = null
    const sound = createWorkTrainAudio({ hornUrl, bellUrl, AudioContextClass: window.AudioContext || window.webkitAudioContext })
    const unlockAudio = () => sound.unlock()
    window.addEventListener('pointerdown', unlockAudio, { capture: true, passive: true })
    window.addEventListener('keydown', unlockAudio, { capture: true })
    const clearSoundTimers = () => {
      if (entryTimer !== null) window.clearTimeout(entryTimer)
      if (exitTimer !== null) window.clearTimeout(exitTimer)
      entryTimer = exitTimer = null
    }
    const moveFrom = (x) => {
      clearSoundTimers()
      passStartX = x
      const endX = passDirection === 1 ? Math.max(x, width + WORK_TRAIN.clearance) : Math.min(x, -WORK_TRAIN.length - WORK_TRAIN.clearance)
      element.style.transform = `translate3d(${x}px, 0, 0)`
      const motion = element.animate([
        { transform: `translate3d(${x}px, 0, 0)` },
        { transform: `translate3d(${endX}px, 0, 0)` },
      ], { duration: Math.abs(endX - x) / WORK_TRAIN.speed * 1000, easing: 'linear', fill: 'forwards' })
      animation = motion
      const entryDistance = passDirection === 1 ? -x - WORK_TRAIN.length : x - width
      const exitDistance = passDirection === 1 ? width - x : x + WORK_TRAIN.length
      if (exitDistance <= 0) sound.leave()
      else {
        if (entryDistance <= 0) sound.enter()
        else entryTimer = window.setTimeout(() => { entryTimer = null; sound.enter() }, entryDistance / WORK_TRAIN.speed * 1000)
        exitTimer = window.setTimeout(() => { exitTimer = null; sound.leave() }, exitDistance / WORK_TRAIN.speed * 1000)
      }
      motion.onfinish = () => {
        if (!active || animation !== motion) return
        element.style.visibility = 'hidden'
        animation = null
        motion.cancel()
        clearSoundTimers()
        sound.finish()
        nextStationDirections.set(project.title, -passDirection)
        traffic.finishPass()
      }
    }
    const traffic = createWorkTrainTraffic({
      schedule: (callback, delay) => window.setTimeout(callback, delay),
      cancel: (timer) => window.clearTimeout(timer),
      direction: nextStationDirections.get(project.title) ?? 1,
      busy: busyRef.current,
      canPass: () => !document.hidden && isProjectUpcoming(project),
      onPass(direction) {
        sound.summon()
        artwork.setAttribute('transform', direction === 1 ? `translate(${WORK_TRAIN.length} 0) scale(-1 1)` : '')
        // Keep lettering outside the mirrored artwork: only its position changes.
        for (const label of labelsRef.current.querySelectorAll('text')) {
          const x = Number(label.dataset.x)
          label.setAttribute('x', direction === 1 ? WORK_TRAIN.length - x : x)
        }
        element.dataset.direction = String(direction)
        passDirection = direction
        moveFrom(workTrainX(0, width, direction))
        element.style.visibility = 'visible'
      },
    })
    const resizeObserver = new ResizeObserver(() => {
      const nextWidth = element.parentElement.clientWidth
      if (nextWidth === width) return
      width = nextWidth
      if (animation) {
        const x = passStartX + passDirection * WORK_TRAIN.speed * Number(animation.currentTime ?? 0) / 1000
        animation.cancel()
        moveFrom(x)
      }
    })
    resizeObserver.observe(element.parentElement)
    trafficRef.current = traffic
    return () => {
      active = false
      traffic.dispose()
      animation?.cancel()
      clearSoundTimers()
      sound.dispose()
      window.removeEventListener('pointerdown', unlockAudio, true)
      window.removeEventListener('keydown', unlockAudio, true)
      resizeObserver.disconnect()
      element.style.visibility = 'hidden'
      if (trafficRef.current === traffic) trafficRef.current = null
    }
  }, [project, trafficRef])

  useEffect(() => {
    busyRef.current = passengerTrainActive
    trafficRef.current?.setBusy(passengerTrainActive)
  }, [passengerTrainActive, trafficRef])

  return (
    <div className="station-work-train" ref={elementRef} style={{ top: WORK_TRAIN.roofY, width: WORK_TRAIN.length, height: WORK_TRAIN.height }} aria-hidden="true">
      <svg viewBox={`0 0 ${WORK_TRAIN.length} ${WORK_TRAIN.height}`}>
        <g ref={artworkRef}>
          <g fill="#302f32" stroke="#17171a" strokeWidth="4">
            {[176, 246, 600, 670, 856, 1082, 1276, 1502].map((x) => <g key={x}><circle cx={x} cy="337" r="28" /><circle cx={x} cy="337" r="12" fill="#77777a" /></g>)}
            <path d="M120 294h596v35H120Zm689-7h330v32H809Zm420 0h330v32h-330Z" fill="#666266" />
          </g>
          <path d="M720 293h90m-752 0H20m1118 0h102m318 0h62" stroke="#4b484b" strokeWidth="16" />
          <path d="m42 277 82-22h603v42H63Z" fill="#e6b724" stroke="#805f19" strokeWidth="4" />
          <path d="M75 172h94V51h157v64h388v159H75Z" fill="#edc52c" stroke="#97751b" strokeWidth="4" />
          <path d="M160 51V27h174v24Zm190 49h355l17 18H350Z" fill="#4b484b" stroke="#302d30" strokeWidth="4" />
          <path d="M313 119h390v20H313Z" fill="#f5d854" />
          <path d="M186 66h55v95h-55Zm69 0h50v95h-50Z" fill="#34383e" stroke="#67583b" strokeWidth="5" />
          <path d="m192 73 15 0-10 79h-5Zm69 0h15l-9 79h-6Z" fill="#92978e" opacity="0.35" />
          <path d="M250 171v96h56v-96Zm-66 0v96h55v-96Z" fill="#d6aa23" stroke="#a17a1a" strokeWidth="3" />
          <path d="M263 192v26" stroke="#ece7d7" strokeWidth="5" strokeLinecap="round" />
          {[356, 400, 444, 488, 532, 576, 620, 664].map((x) => <path key={x} d={`M${x} 161v79m8-79v79m8-79v79`} stroke="#a48226" strokeWidth="3" />)}
          <path d="m80 175 30 0 25 41v43h-14l-41-66Zm44 0h28l17 27v45Z" fill="#383639" />
          <path d="M88 180v85m45-88v88m200-38v38m120-38v38m120-38v38m120-80v80M85 229h608" fill="none" stroke="#eee3a8" strokeWidth="5" strokeLinejoin="round" />
          <path d="M40 297h76l-23 29H24Z" fill="#d6aa23" stroke="#805f19" strokeWidth="3" />
          <path d="M151 272v41h-39m39-19h-39" stroke="#4b484b" strokeWidth="6" />
          <circle cx="172" cy="50" r="8" fill="#fff6ce" stroke="#514c43" strokeWidth="4" />
          <circle cx="172" cy="73" r="7" fill="#fff6ce" stroke="#514c43" strokeWidth="4" />
          <path d="M280 21v-9h22v9m57 78V64h18v35" stroke="#4b484b" strokeWidth="7" />
          <rect x="212" y="9" width="26" height="14" rx="5" fill="#e9a329" stroke="#8d651e" strokeWidth="3" />
          <path d="M788 263h369v27H788Z" fill="#d6aa23" stroke="#805f19" strokeWidth="4" />
          <path d="M803 264v-54m339 54v-54m-339 10h339" fill="none" stroke="#c9bd93" strokeWidth="5" />
          <rect x="834" y="187" width="109" height="74" rx="4" fill="#d6aa23" stroke="#805f19" strokeWidth="3" />
          <path d="M844 199h89m-89 10h89m-89 10h89m-89 10h89m-89 10h89" stroke="#8d742b" strokeWidth="3" />
          <path d="M883 181v-10h16v10" fill="none" stroke="#57504a" strokeWidth="5" />
          <path d="M968 247h135v14H968Zm10-15h116v13H978Zm-10-15h135v13H968Z" fill="#827a6d" stroke="#514c43" strokeWidth="3" />
          <path d="M1002 214v49m66-49v49" stroke="#e6c56e" strokeWidth="5" />
          <g aria-label="Flatbed wagon carrying a purple portable toilet">
            <path d="M1208 263h369v27h-369Z" fill="#d6aa23" stroke="#805f19" strokeWidth="4" />
            <path d="M1223 264v-54m339 54v-54m-339 10h339" fill="none" stroke="#c9bd93" strokeWidth="5" />
            <path d="M1322 51h141v205h-141Z" fill="#9862bd" stroke="#624478" strokeWidth="4" />
            <path d="M1443 51h20v205h-20Z" fill="#75528f" />
            <path d="M1317 55V43q5-20 30-20h86q25 0 35 20v12Z" fill="#d8c4e7" stroke="#624478" strokeWidth="4" strokeLinejoin="round" />
            <rect x="1334" y="69" width="105" height="179" rx="6" fill="#ab80c7" stroke="#624478" strokeWidth="4" />
            <path d="M1352 82h69m-69 7h69m-69 7h69" stroke="#624478" strokeWidth="3" />
            <rect x="1365" y="104" width="43" height="31" rx="4" fill="#f1eaf6" />
            <path d="M1424 158v28" stroke="#f1eaf6" strokeWidth="6" strokeLinecap="round" />
            <circle cx="1424" cy="149" r="4" fill="#493156" />
            <path d="M1348 148v84m8-84v84m49-84v84m8-84v84" stroke="#9862bd" strokeWidth="3" />
            <path d="M1317 253h152v10h-152Z" fill="#493156" />
          </g>
        </g>
        <g ref={labelsRef} fill="#4c411e" textAnchor="middle">
          <text data-x="465" x="465" y="149" fontSize="13">M · WORK SERVICE</text>
          <text data-x="205" x="205" y="252" fontSize="18">076</text>
          <text data-x="1386" x="1386" y="126" fontSize="18" fill="#624478">WC</text>
        </g>
      </svg>
    </div>
  )
}

export default StationWorkTrain
