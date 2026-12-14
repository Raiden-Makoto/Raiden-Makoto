import { getTodayEST, parseDateEST } from '../utils/projectDates'

function ProjectCard({ project, showProjectLink = false }) {
  // Use EST for consistent date comparison
  const todayEST = getTodayEST()
  const releaseDateEST = parseDateEST(project.releaseDate)
  const isFuture = releaseDateEST && releaseDateEST > todayEST
  
  const displayDescription = isFuture ? "Something awesome is in development!" : project.description
  const displayTech = isFuture ? "???" : (project.technologies && project.technologies.length > 0 ? project.technologies.join(', ') : '')
  
  const renderDescription = (desc) => {
    const lines = desc.split('\n').map(line => line.trim()).filter(line => line);
    
    // Helper function to render text with italic support (*text*)
    const renderText = (text) => {
      const parts = text.split(/(\*[^*]+\*)/g);
      return parts.map((part, idx) => {
        if (part.startsWith('*') && part.endsWith('*')) {
          return <em key={idx}>{part.slice(1, -1)}</em>;
        }
        return part;
      });
    };
    
    // Check if description contains list items (lines starting with "-")
    const hasList = lines.some(line => line.startsWith('-'));
    
    if (hasList) {
      // Find the intro text (everything before the first list item)
      const introIndex = lines.findIndex(line => line.startsWith('-'));
      const intro = introIndex > 0 ? lines.slice(0, introIndex).join(' ') : null;
      const listItems = lines.slice(introIndex).map(line => line.replace(/^- /, ''));
      
      return (
        <>
          {intro && <p>{renderText(intro)}</p>}
          <ul>
            {listItems.map((item, idx) => (
              <li key={idx}>{renderText(item)}</li>
            ))}
          </ul>
        </>
      );
    } else {
      return <p>{renderText(desc)}</p>;
    }
  }


  return (
    <article className="project-card" aria-label={project.title}>
      <div className="project-info">
        <div className="project-tech">
          <strong>Tech Stack:</strong> {displayTech}
        </div>
        {renderDescription(displayDescription)}
        {!isFuture && (project.demoAvailable || showProjectLink) && project.projectUrl && (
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
