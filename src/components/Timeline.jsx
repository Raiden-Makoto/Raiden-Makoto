import { useEffect, useRef, useState } from 'react'
import { projects } from '../data/projects'
import ProjectCard from './ProjectCard'
import './Timeline.css'

const TRAIN_SPEED = 320 // Pixels per second.
// Undated legacy projects come before projects with recorded release dates.
const chronologicalProjects = [...projects].sort((a, b) =>
  (a.releaseDate || '').localeCompare(b.releaseDate || ''),
)
const stationCount = chronologicalProjects.length + 1

function Timeline() {
  const [activeProject, setActiveProject] = useState(null)
  const [trainStation, setTrainStation] = useState(null)
  const timelineRef = useRef(null)
  const trainRef = useRef(null)
  const stationRefs = useRef([])
  const pendingTripRef = useRef(null)

  const selectStation = (project, index) => {
    const train = trainRef.current
    const station = stationRefs.current[index]
    let distance = 0
    let animation = null
    pendingTripRef.current = null

    if (train && station) {
      const trainBounds = train.getBoundingClientRect()
      const stationBounds = station.getBoundingClientRect()
      const currentLeft = parseFloat(window.getComputedStyle(train).left)
      distance = stationBounds.left + stationBounds.width / 2
        - (trainBounds.left + trainBounds.width / 2)

      // Read the current position before cancelling, so rapid clicks can redirect
      // an in-flight train without jumping or changing its travel speed.
      train.getAnimations().forEach((runningAnimation) => runningAnimation.cancel())

      if (distance !== 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        animation = train.animate(
          [{ left: `${currentLeft}px` }, { left: `${currentLeft + distance}px` }],
          { duration: Math.abs(distance) / TRAIN_SPEED * 1000, easing: 'linear' },
        )
      }
    }

    if (animation) {
      setActiveProject(null)
      const trip = { animation, title: project.title }
      pendingTripRef.current = trip
      animation.onfinish = () => {
        if (pendingTripRef.current !== trip) return
        pendingTripRef.current = null
        setActiveProject(trip.title)
      }
    } else {
      setActiveProject((current) => current === project.title ? null : project.title)
    }
    setTrainStation((current) => ({
      index,
      direction: distance !== 0
        ? Math.sign(distance)
        : (current?.direction ?? 1),
    }))
  }

  useEffect(() => {
    const centerTimeline = () => {
      const timeline = timelineRef.current
      if (timeline) {
        timeline.scrollLeft = (timeline.scrollWidth - timeline.clientWidth) / 2
      }
    }

    const handleResize = () => {
      // Resizing snaps the train to its destination, so complete that arrival.
      trainRef.current?.getAnimations().forEach((animation) => animation.cancel())
      const trip = pendingTripRef.current
      if (trip) {
        pendingTripRef.current = null
        setActiveProject(trip.title)
      }
      centerTimeline()
    }

    centerTimeline()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      pendingTripRef.current?.animation.cancel()
      pendingTripRef.current = null
    }
  }, [])

  return (
    <section id="projects" className="content-section" aria-labelledby="projects-heading">
      <h1 id="projects-heading">Projects</h1>
      <div className="timeline" ref={timelineRef}>
        <div className="timeline-map">
          <ol className="timeline-stops" onKeyDown={(event) => {
            if (event.key === 'Escape') {
              pendingTripRef.current = null
              setActiveProject(null)
            }
          }}>
            {chronologicalProjects.map((project, index) => {
              const isOpen = activeProject === project.title

              return (
                <li className={`timeline-stop${isOpen ? ' timeline-stop-active' : ''}`} key={project.title}>
                  <span
                    className="timeline-circle"
                    aria-hidden="true"
                    ref={(element) => { stationRefs.current[index] = element }}
                  />
                  <button
                    type="button"
                    className="timeline-label"
                    id={`station-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={`station-details-${index}`}
                    onClick={() => selectStation(project, index)}
                  >
                    {project.title}
                  </button>
                  <div
                    className="timeline-project"
                    id={`station-details-${index}`}
                    role="region"
                    aria-labelledby={`station-${index}`}
                    hidden={!isOpen}
                  >
                    {isOpen && <ProjectCard project={project} />}
                  </div>
                </li>
              )
            })}
            <li className="timeline-stop timeline-extension">
              <span className="timeline-circle" aria-hidden="true" />
              <span className="timeline-label">
                Future Extension
                <small className="timeline-extension-note">more projects soon</small>
              </span>
            </li>
          </ol>
          {trainStation && (
            <div
              className="timeline-train"
              ref={trainRef}
              aria-hidden="true"
              style={{
                '--train-position': (trainStation.index + 0.5) / stationCount,
                '--train-direction': trainStation.direction,
              }}
            >
              <svg viewBox="0 0 64 28" fill="none">
                <g fill="var(--timeline-surface)" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="4" width="27" height="17" rx="4" />
                  <path d="M38 4h14c5 0 10 6 10 11v3a3 3 0 0 1-3 3H38a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Z" />
                  <path d="M29 16h5" />
                </g>
                <g fill="currentColor">
                  <rect x="7" y="8" width="6" height="6" rx="1" />
                  <rect x="17" y="8" width="6" height="6" rx="1" />
                  <rect x="39" y="8" width="6" height="6" rx="1" />
                  <path d="M49 8h3c3 0 5 3 6 6h-9Z" />
                  <circle cx="9" cy="24" r="3" />
                  <circle cx="23" cy="24" r="3" />
                  <circle cx="40" cy="24" r="3" />
                  <circle cx="56" cy="24" r="3" />
                </g>
              </svg>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Timeline
