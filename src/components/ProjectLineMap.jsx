import { useId } from 'react'
import { projects } from '../data/projects'

const orderedProjects = [...projects].sort((a, b) => (a.releaseDate || '').localeCompare(b.releaseDate || ''))

function ProjectLineMap({ interactive = false, onProjectSelect }) {
  const metalId = useId()
  return (
    <g aria-label="Project Line map">
      <defs><linearGradient id={metalId}><stop stopColor="#746c7c" /><stop offset="0.35" stopColor="#ded8e3" /><stop offset="0.6" stopColor="#b7aebf" /><stop offset="1" stopColor="#716579" /></linearGradient></defs>
      <rect x="540" y="350" width="520" height="220" rx="3" fill={`url(#${metalId})`} stroke="#75657f" strokeWidth="4" />
      <rect x="550" y="360" width="500" height="200" fill="#f0ebf3" />
      <text x="567" y="385" fill="#624478" fontSize="14" letterSpacing="2">PROJECT LINE</text>
      <path d="M570 518h416" stroke="#9862bd" strokeWidth="7" strokeLinecap="round" />
      <path d="M986 518h42" stroke="#ad8ec2" strokeWidth="5" strokeDasharray="6 6" />
      {orderedProjects.map((project, index) => {
        const x = 575 + index * 78
        return (
          <g key={project.title}>
            <circle cx={x} cy="518" r="7" fill="#f5eff9" stroke="#9862bd" strokeWidth="3" />
            <text transform={`translate(${x + 3} 499) rotate(-45)`} fill="#493156" fontSize="10.8" fontWeight="700"
              className={interactive ? 'terminus-map-project-title' : undefined}
              role={interactive ? 'button' : undefined} tabIndex={interactive ? 0 : undefined}
              onClick={interactive ? (event) => { event.stopPropagation(); onProjectSelect?.(project) } : undefined}
              onKeyDown={interactive ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  event.stopPropagation()
                  onProjectSelect?.(project)
                }
              } : undefined}>
              {project.title}
            </text>
          </g>
        )
      })}
    </g>
  )
}

export default ProjectLineMap
