import { useEffect, useState } from 'react'
import ProjectCard from './ProjectCard'
import StationConstruction, { StationConstructionCones } from './StationConstruction'
import { neighboringProjects } from '../utils/projectLine'
import { getTodayEST, isProjectUpcoming } from '../utils/projectDates'
import './ProjectStationDisplay.css'

function ProjectStationDisplay({ project, onSelectProject, canTravel, detailsOnRight = false }) {
  const { previous, next } = neighboringProjects(project)
  const [today, setToday] = useState(getTodayEST)
  const upcoming = isProjectUpcoming(project, today)

  useEffect(() => {
    if (!upcoming) return
    const update = () => {
      const next = getTodayEST()
      setToday((previous) => previous.getTime() === next.getTime() ? previous : next)
    }
    const timer = window.setInterval(update, 60000)
    window.addEventListener('focus', update)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update) }
  }, [upcoming])

  return (
    <div className="station-project-display" data-details-side={detailsOnRight ? 'right' : 'left'}>
      <section className="station-project-details" aria-label={upcoming ? 'Station under construction' : project ? `${project.title} project details` : 'Project details'}>
        {upcoming ? <StationConstruction project={project} today={today} /> : project ? <ProjectCard project={project} /> : <div className="station-project-placeholder">Project details</div>}
      </section>
      {upcoming && <>
        <section className="station-construction-opposite" aria-label="Station under construction">
          <StationConstruction project={project} today={today} variant="barrier" />
        </section>
        <StationConstructionCones />
        <StationConstructionCones opposite />
      </>}
      {!upcoming && (!project || project.image) && <figure className="station-project-image">
        {project?.image
          ? <img src={`/${project.image}`} alt={`${project.title} preview`} decoding="async" />
          : <div className="station-project-placeholder">Project image</div>}
      </figure>}
      <button className="station-project-nav station-project-previous" type="button" disabled={!canTravel || !previous}
        onClick={() => onSelectProject(previous)} aria-label={previous ? `Request a train to ${previous.title} station` : 'No previous project station'}>
        <span className="station-project-nav-arrow" aria-hidden="true">←</span>
        {previous && <span className="station-project-nav-label">{previous.title} Station</span>}
      </button>
      <button className="station-project-nav station-project-next" type="button" disabled={!canTravel || !next}
        onClick={() => onSelectProject(next)} aria-label={next ? `Request a train to ${next.title} station` : 'No next project station'}>
        <span className="station-project-nav-arrow" aria-hidden="true">→</span>
        {next && <span className="station-project-nav-label">{next.title} Station</span>}
      </button>
    </div>
  )
}

export default ProjectStationDisplay
