import { useId } from 'react'
import { PROJECT_LINE_PROJECTS } from '../utils/projectLine'
import { projectLineLayout } from '../utils/projectLineLayout'

function ProjectLineMap({ interactive = false, onProjectSelect }) {
  const metalId = useId()
  const layout = projectLineLayout(PROJECT_LINE_PROJECTS)
  const width = interactive ? layout.width : 520
  const height = interactive ? layout.height : 220
  return (
    <g aria-label="Project Line map">
      <defs><linearGradient id={metalId}><stop stopColor="#746c7c" /><stop offset="0.35" stopColor="#ded8e3" /><stop offset="0.6" stopColor="#b7aebf" /><stop offset="1" stopColor="#716579" /></linearGradient></defs>
      <rect x="540" y="350" width={width} height={height} rx="3" fill={`url(#${metalId})`} stroke="#75657f" strokeWidth="4" />
      <rect x="550" y="360" width={width - 20} height={height - 20} fill="#f0ebf3" />
      <svg x="550" y="360" width={width - 20} height={height - 20} viewBox={layout.contentViewBox}>
      <text x="567" y="385" fill="#624478" fontSize="14" letterSpacing="2">PROJECT LINE</text>
      <path d={`M570 518H${layout.lineEnd}`} stroke="#9862bd" strokeWidth="7" strokeLinecap="round" />
      <path d={`M${layout.lineEnd} 518H${layout.extensionEnd}`} stroke="#ad8ec2" strokeWidth="5" strokeDasharray="6 6" />
      {PROJECT_LINE_PROJECTS.map((project, index) => {
        const x = layout.stationXs[index]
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
      </svg>
    </g>
  )
}

export default ProjectLineMap
