import ProjectCard from './ProjectCard'
import { neighboringProjects } from '../utils/projectLine'
import { isProjectUpcoming } from '../utils/projectDates'
import './ProjectStationDisplay.css'

function ProjectStationDisplay({ project, onSelectProject, canTravel, detailsOnRight = false }) {
  const { previous, next } = neighboringProjects(project)
  const upcoming = isProjectUpcoming(project)

  return (
    <div className="station-project-display" data-details-side={detailsOnRight ? 'right' : 'left'}>
      {!upcoming && <section className="station-project-details" aria-label={project ? `${project.title} project details` : 'Project details'}>
        {project ? <ProjectCard project={project} /> : <div className="station-project-placeholder">Project details</div>}
      </section>}
      {!upcoming && (!project || project.image) && <figure className="station-project-image">
        {project?.image
          ? <img src={`/${project.image}`} alt={`${project.title} preview`} />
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
