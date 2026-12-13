import { useEffect, useRef, useState } from 'react'
import { projects } from '../data/projects'
import ProjectCard from './ProjectCard'
import './Timeline.css'

function Timeline() {
  const [activeProject, setActiveProject] = useState(null)
  const timelineRef = useRef(null)

  useEffect(() => {
    const centerTimeline = () => {
      const timeline = timelineRef.current
      if (timeline) {
        timeline.scrollLeft = (timeline.scrollWidth - timeline.clientWidth) / 2
      }
    }

    centerTimeline()
    window.addEventListener('resize', centerTimeline)
    return () => window.removeEventListener('resize', centerTimeline)
  }, [])

  return (
    <section id="projects" className="content-section" aria-labelledby="projects-heading">
      <h1 id="projects-heading">Projects</h1>
      <div className="timeline" ref={timelineRef}>
        <ol className="timeline-stops" onKeyDown={(event) => {
          if (event.key === 'Escape') setActiveProject(null)
        }}>
          {projects.map((project, index) => {
            const isOpen = activeProject === project.title

            return (
              <li className={`timeline-stop${isOpen ? ' timeline-stop-active' : ''}`} key={project.title}>
                <span className="timeline-circle" aria-hidden="true" />
                <button
                  type="button"
                  className="timeline-label"
                  id={`station-${index}`}
                  aria-expanded={isOpen}
                  aria-controls={`station-details-${index}`}
                  onClick={() => setActiveProject(isOpen ? null : project.title)}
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
        </ol>
      </div>
    </section>
  )
}

export default Timeline
