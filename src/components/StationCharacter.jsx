function StationCharacter({ width = '100%', height = '100%' }) {
  return (
    <svg className="station-walker-figure" width={width} height={height} viewBox="0 0 50 80" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
      <g className="walker-body">
        <circle cx="25" cy="12" r="8" fill="#a878cc" />
        <path d="M25 22v23" />
      </g>
      <g className="walker-side-limbs">
        <path className="walker-arm walker-arm-left" d="m25 28-13 14" />
        <path className="walker-arm walker-arm-right" d="m25 28 13 14" />
        <path className="walker-leg walker-leg-left" d="m25 45-11 29" />
        <path className="walker-leg walker-leg-right" d="m25 45 11 29" />
      </g>
      <g className="walker-depth-limbs">
        <path className="walker-depth-arm walker-depth-arm-left" d="m25 28-7 10 1 9" />
        <path className="walker-depth-arm walker-depth-arm-right" d="m25 28 7 10-1 9" />
        <path className="walker-depth-leg walker-depth-leg-left" d="m25 45-5 14 1 15" />
        <path className="walker-depth-leg walker-depth-leg-right" d="m25 45 5 14-1 15" />
      </g>
    </svg>
  )
}

export default StationCharacter
