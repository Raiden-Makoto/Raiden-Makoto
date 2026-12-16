import { isProjectUpcoming } from '../utils/projectDates'

function ProjectCard({ project }) {
  if (isProjectUpcoming(project)) return null
  const displayTech = project.technologies?.join(', ') || ''
  
  return (
    <article className="project-card" aria-label={project.title}>
      <div className="project-info">
        <div className="project-tech">
          <strong>Tech Stack:</strong> {displayTech}
        </div>
        <p>{project.description}</p>
        {project.projectUrl && (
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
