import { useState, useMemo } from 'react'
import { projects } from '../data/projects'
import ProjectCard from './ProjectCard'

function Projects() {
  const [showDemosOnly, setShowDemosOnly] = useState(false)
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false)

  // Filter and sort projects based on release date
  const visibleProjects = useMemo(() => {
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
        {visibleProjects.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
    </section>
  )
}

export default Projects
