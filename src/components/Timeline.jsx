import './Timeline.css'

function Timeline() {
  return (
    <section id="projects" className="content-section" aria-labelledby="projects-heading">
      <h1 id="projects-heading">Projects</h1>
      <div className="timeline">
        <ol className="timeline-stops">
          {Array.from({ length: 12 }, (_, index) => (
            <li className="timeline-stop" key={index}>
              <span className="timeline-circle" aria-hidden="true" />
              <span className="timeline-label">sample text</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default Timeline
