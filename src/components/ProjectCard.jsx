import { getTodayEST, parseDateEST } from '../utils/projectDates'

function ProjectCard({ project }) {
  // Use EST for consistent date comparison
  const todayEST = getTodayEST()
  const releaseDateEST = parseDateEST(project.releaseDate)
  const isFuture = releaseDateEST && releaseDateEST > todayEST
  
  const displayDescription = isFuture ? "Something awesome is in development!" : project.description
  const displayTech = isFuture ? "???" : (project.technologies && project.technologies.length > 0 ? project.technologies.join(', ') : '')
  
  return (
    <article className="project-card" aria-label={project.title}>
      <div className="project-info">
        <div className="project-tech">
          <strong>Tech Stack:</strong> {displayTech}
        </div>
        <p>{displayDescription}</p>
        {!isFuture && project.projectUrl && (
          <div className="demo-container">
            <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="demo-tag">
              {project.demoAvailable ? 'Demo Available' : 'View Project'}
            </a>
          </div>
        )}
      </div>
    </article>
  )
}

export default ProjectCard
