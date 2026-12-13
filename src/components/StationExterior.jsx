import HangingTV from './HangingTV'

function StationExterior() {
  return (
    <g>
      <defs>
        <linearGradient id="exterior-concrete" x2="1" y2="0.3">
          <stop stopColor="#aaa8ad" /><stop offset="0.5" stopColor="#dcdbe0" /><stop offset="1" stopColor="#929096" />
        </linearGradient>
        <linearGradient id="exterior-windows" x2="0" y2="1">
          <stop stopColor="#827789" /><stop offset="0.6" stopColor="#3f3449" /><stop offset="1" stopColor="#65596f" />
        </linearGradient>
        <linearGradient id="exterior-interior" x2="0" y2="1">
          <stop stopColor="#45384f" /><stop offset="0.55" stopColor="#28212f" /><stop offset="1" stopColor="#16121d" />
        </linearGradient>
        <pattern id="exterior-concrete-joints" width="94" height="64" patternUnits="userSpaceOnUse">
          <path d="M0 1h94M1 0v64" fill="none" stroke="#6d6874" strokeOpacity="0.22" strokeWidth="2" />
          <path d="M4 4h86" stroke="#f3f0f6" strokeOpacity="0.3" />
        </pattern>
      </defs>

      <path d="M0 0h1200v760H0Z" fill="#b6b3bc" />
      <path d="M0 0h1200v610H0Z" fill="url(#exterior-concrete)" />
      <path d="M0 0h1200v610H0Z" fill="url(#exterior-concrete-joints)" />
      <path d="M0 610h1200v150H0Z" fill="#8a8691" />
      <path d="m0 760 315-150m885 150L885 610M0 690h1200m-890-80-40 150m270-150v150m280-150 40 150" stroke="#625a6b" strokeWidth="2" opacity="0.6" />
      <path d="M320 606h570l175 154H155Z" fill="#332a3d" opacity="0.55" />
      <path d="M0 0h1200v44H0Z" fill="#6d6874" />
      <path d="M0 48h1200" stroke="#624478" strokeWidth="9" />
      <path d="M0 57h1200" stroke="#dad7df" strokeWidth="3" />

      {Array.from({ length: 12 }, (_, index) => (
        <g key={index}>
          <path d={`M${index * 100 + 8} 70h84v132h-84Z`} fill="url(#exterior-windows)" stroke="#c9c6ce" strokeWidth="4" />
          <path d={`M${index * 100 + 14} 75v122`} stroke="#f1edf5" strokeWidth="2" opacity="0.4" />
        </g>
      ))}
      <path d="M0 208h1200" stroke="#624478" strokeWidth="8" />

      <path d="M296 270h608v340H296Z" fill="#392746" />
      <path d="M308 282h584v324H308Z" fill="url(#exterior-interior)" />
      <path d="M310 283h580v45H310Z" fill="#514458" />
      <path d="M310 300h580m-580 45h580m-580 50h580" stroke="#1d1724" strokeWidth="9" />
      <path d="M350 319h205m90 0h205" stroke="#ded1e8" strokeWidth="3" />
      <path d="M358 408h484v84H358Z" fill="#695d75" opacity="0.45" />
      <HangingTV x={525} y={340} width={150} height={85} ceilingY={300} />

      {[348, 418, 488, 558, 628, 698, 768, 838].map((x) => (
        <g key={x}>
          <path d={`M${x} 498h20v98h-20Z`} fill="#624478" />
          <path d={`M${x + 3} 500h14v22h-14Z`} fill="#b58ad3" />
          <path d={`M${x + 4} 532h12v32h-12Z`} fill="#2f203f" />
          <path d={`M${x + 20} 523h35v8h-35Z`} fill="#29212f" />
          <path d={`M${x} 588h20`} stroke="#c7b0db" strokeWidth="3" />
        </g>
      ))}

      <path d="M300 278v332m600-332v332" stroke="#6d4b83" strokeWidth="10" />
      <path d="M308 278v332m584-332v332" stroke="#ae8cc3" strokeWidth="3" />
      <path d="M295 611h610" stroke="#44324f" strokeWidth="8" />
      <path d="M296 216h608v62H296Z" fill="#49305f" stroke="#33233f" strokeWidth="4" />
      <path d="M0 592h290m620 0h290" stroke="#847a8f" strokeWidth="8" />

      {[55, 1030].map((x) => (
        <g key={x} transform={`translate(${x} 380)`}>
          <rect width="112" height="162" fill="#efecf3" stroke="#6d6177" strokeWidth="5" />
        </g>
      ))}
      <path d="m0 760 150-150h125L130 760Z" fill="#dac9e8" opacity="0.35" />
    </g>
  )
}

export default StationExterior
