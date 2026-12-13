import { useState, useEffect, useMemo } from 'react'
import { projects } from '../data/projects'

// Helper function to get today's date in EST (UTC-5)
const getTodayEST = () => {
  const now = new Date()
  // Get current UTC time
  const utcHours = now.getUTCHours()
  const utcDate = now.getUTCDate()
  const utcMonth = now.getUTCMonth()
  const utcYear = now.getUTCFullYear()
  
  // EST is UTC-5, so subtract 5 hours to get EST time
  let estHours = utcHours - 5
  let estDate = utcDate
  let estMonth = utcMonth
  let estYear = utcYear
  
  // Handle day rollover
  if (estHours < 0) {
    estHours += 24
    estDate--
    if (estDate < 1) {
      estMonth--
      if (estMonth < 0) {
        estMonth = 11
        estYear--
      }
      estDate = new Date(estYear, estMonth + 1, 0).getDate()
    }
  }
  
  // Return midnight EST as UTC (midnight EST = 5:00 AM UTC)
  return new Date(Date.UTC(estYear, estMonth, estDate, 5, 0, 0, 0))
}

// Helper function to parse release date as EST midnight
const parseDateEST = (dateString) => {
  if (!dateString) return null
  // Parse as YYYY-MM-DD and interpret as EST midnight
  // EST midnight = 5:00 AM UTC on the same date
  const [year, month, day] = dateString.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day, 5, 0, 0, 0))
}

function Projects() {
  const [showDemosOnly, setShowDemosOnly] = useState(false)
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false)

  // Filter and sort projects based on release date
  const visibleProjects = useMemo(() => {
    // Use EST for consistent date comparison
    const todayEST = getTodayEST()
    
    // Apply filters
    let filtered = projects.filter(project => {
      if (!project.title) return false
      if (showDemosOnly && !project.demoAvailable) return false
      if (showFeaturedOnly && !project.isFeatured) return false
      return true
    })
    
    // Sort: featured projects first, then by release date (newest first)
    return filtered.sort((a, b) => {
      const aFeatured = a.isFeatured === true
      const bFeatured = b.isFeatured === true
      
      // Featured projects come first
      if (aFeatured && !bFeatured) {
        return -1
      }
      if (!aFeatured && bFeatured) {
        return 1
      }
      
      // Within the same featured status, sort by release date
      // If both have release dates, sort by date (newest first)
      if (a.releaseDate && b.releaseDate) {
        return new Date(b.releaseDate) - new Date(a.releaseDate)
      }
      // If only a has a release date, a comes first
      if (a.releaseDate && !b.releaseDate) {
        return -1
      }
      // If only b has a release date, b comes first
      if (!a.releaseDate && b.releaseDate) {
        return 1
      }
      // If neither has a release date, maintain original order
      return 0
    })
  }, [showDemosOnly, showFeaturedOnly])

  // Preload all project images for faster loading
  useEffect(() => {
    // Use EST for consistent date comparison
    const todayEST = getTodayEST()
    
    visibleProjects.forEach((project) => {
      const releaseDateEST = parseDateEST(project.releaseDate)
      const isFuture = releaseDateEST && releaseDateEST > todayEST
      const imageToLoad = isFuture ? "mystery.jpg" : project.image
      
      if (imageToLoad) {
        const img = new Image();
        img.src = imageToLoad;
        // Images will be cached by browser and service worker
      }
    });
  }, [visibleProjects])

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
    <section id="projects" className="content-section">
      <h1>Projects</h1>
      <div className="project-filters">
        <button 
          className={`filter-btn ${showDemosOnly ? 'active' : ''}`}
          onClick={() => setShowDemosOnly(!showDemosOnly)}
        >
          Demo Available
        </button>
        <button 
          className={`filter-btn ${showFeaturedOnly ? 'active' : ''}`}
          onClick={() => setShowFeaturedOnly(!showFeaturedOnly)}
        >
          Featured
        </button>
        {(showDemosOnly || showFeaturedOnly) && (
          <button 
            className="filter-btn clear-filters"
            onClick={() => {
              setShowDemosOnly(false)
              setShowFeaturedOnly(false)
            }}
          >
            Clear Filters
          </button>
        )}
      </div>
      <div className="projects-grid">
        {visibleProjects.map((project, index) => {
          // Use EST for consistent date comparison
          const todayEST = getTodayEST()
          const releaseDateEST = parseDateEST(project.releaseDate)
          const isFuture = releaseDateEST && releaseDateEST > todayEST
          
          const displayImage = isFuture ? "mystery.jpg" : (project.image || null)
          const displayDescription = isFuture ? "Something awesome is in development!" : project.description
          const displayTech = isFuture ? "???" : (project.technologies && project.technologies.length > 0 ? project.technologies.join(', ') : '')
          
          return (
            <div key={index} className="project-card">
              {displayImage ? (
                <img src={displayImage} alt={project.title} className="project-image" />
              ) : (
                <div className="project-image-placeholder"></div>
              )}
              <div className="project-info">
                <h3>
                  {project.title}
                  {project.isFeatured && (
                    <span className="featured-star" title="Featured Project">
                      <svg width="24" height="28" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                      </svg>
                    </span>
                  )}
                </h3>
                <div className="project-tech">
                  <strong>Tech Stack:</strong> {displayTech}
                </div>
                {!isFuture && project.demoAvailable && project.projectUrl && (
                  <div className="demo-container">
                    <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="demo-tag">
                      Demo Available
                    </a>
                  </div>
                )}
                {renderDescription(displayDescription)}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default Projects
