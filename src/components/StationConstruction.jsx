import { daysUntilProjectRelease } from '../utils/projectDates'

function Cone({ x }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx="27" cy="64" rx="26" ry="3" fill="#35273f" opacity="0.2" />
      <path d="M5 58h44l4 7H1Z" fill="#493156" stroke="#302139" strokeWidth="1.5" />
      <path d="m23 6-14 52h36L31 6Z" fill="#9862bd" stroke="#624478" strokeWidth="2" />
      <path d="m20 17-3 11h20l-3-11Zm-6 23-3 11h32l-3-11Z" fill="#f1eaf6" />
      <path d="m25 8-12 48" stroke="#c7a6dd" strokeWidth="2" />
    </g>
  )
}

function StationConstruction({ project, today, variant = 'worker' }) {
  const days = daysUntilProjectRelease(project, today)
  return (
    <article className="station-construction-poster">
      {variant === 'barrier' ? <svg className="station-construction-art" viewBox="0 0 360 154" role="img" aria-label="Construction barricade with a hard hat and striped safety rails">
        <path d="M150 48a30 30 0 0 1 60 0v7h-60Z" fill="#9862bd" stroke="#624478" strokeWidth="3" />
        <path d="M176 19h8v30h-8Z" fill="#c7a6dd" />
        <path d="M142 55h76" stroke="#493156" strokeWidth="7" strokeLinecap="round" />
        <path d="M78 82v55m204-55v55" stroke="#82758d" strokeWidth="10" />
        <path d="M62 138h32m172 0h32" stroke="#493156" strokeWidth="7" strokeLinecap="round" />
        <path d="M60 74h240v28H60Zm0 36h240v16H60Z" fill="#f1eaf6" />
        <path d="m60 74 28 28h28L88 74Zm56 0 28 28h28l-28-28Zm56 0 28 28h28l-28-28Zm56 0 28 28h28l-28-28Zm56 0 16 16V74ZM72 110l16 16h28l-16-16Zm56 0 16 16h28l-16-16Zm56 0 16 16h28l-16-16Zm56 0 16 16h28l-16-16Z" fill="#9862bd" />
        <path d="M60 74h240v28H60Zm0 36h240v16H60Z" fill="none" stroke="#624478" strokeWidth="3" strokeLinejoin="round" />
        <path d="M20 143h320" stroke="#b6a4c2" strokeWidth="3" />
      </svg> : <svg className="station-construction-art" viewBox="0 0 360 154" role="img" aria-label="Station construction sign with a worker digging beside traffic cones">
        <path d="m180 8 79 126H101Z" fill="#d1b5e3" stroke="#624478" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="175" cy="48" r="10" fill="#493156" />
        <path d="M163 45q0-14 12-14t12 14Z" fill="#9862bd" />
        <path d="M161 45h28" stroke="#493156" strokeWidth="4" strokeLinecap="round" />
        <path d="m174 64-6 24 17 10 5 24m-22-34-14 33m20-57 17 17 16-5m-33-12-12 17 23 9" fill="none" stroke="#493156" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m199 65 15 53m-8-7 17-4-1 17-8 3Z" fill="#624478" stroke="#493156" strokeWidth="3" strokeLinejoin="round" />
        <path d="m197 130 15-8 9 2 9-6 12 12Z" fill="#82758d" />
        <g transform="translate(24 74) scale(0.9)"><Cone x={0} /></g>
        <g transform="translate(288 74) scale(0.9)"><Cone x={0} /></g>
        <path d="M20 143h320" stroke="#b6a4c2" strokeWidth="3" />
      </svg>}
      <h2>This station is under construction</h2>
      <p className="station-construction-countdown">Grand opening: <time dateTime={project.releaseDate}>{days} {days === 1 ? 'day' : 'days'}</time></p>
    </article>
  )
}

export function StationConstructionCones({ opposite = false }) {
  return (
    <svg className={`station-construction-cones${opposite ? ' station-construction-cones-opposite' : ''}`} viewBox="0 0 210 68" aria-hidden="true">
      <Cone x={0} /><Cone x={78} /><Cone x={156} />
    </svg>
  )
}

export default StationConstruction
