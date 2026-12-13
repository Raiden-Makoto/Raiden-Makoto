import { projects } from '../data/projects'
import './Timeline.css'

function Timeline() {
  return (
    <section id="projects" className="content-section" aria-labelledby="projects-heading">
      <h1 id="projects-heading">Projects</h1>
      <div className="timeline">
        <ol className="timeline-stops">
          {projects.map((project) => (
            <li className="timeline-stop" key={project.title}>
              <span className="timeline-circle" aria-hidden="true" />
              <span className="timeline-label">{project.title}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Timeline
