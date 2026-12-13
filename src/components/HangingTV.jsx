import { useEffect, useState } from 'react'

function HangingTV({ x, y, width, height, ceilingY }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  const localTime = [now.getHours(), now.getMinutes(), now.getSeconds()]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')

  return (
    <g>
      {[0.3, 0.7].map((position) => {
        const mountX = x + width * position
        return (
          <g key={position}>
            <path d={`M${mountX - 10} ${ceilingY}h20`} stroke="#a49aaf" strokeWidth="5" />
            <path d={`M${mountX} ${ceilingY}V${y}`} stroke="#77707e" strokeWidth="5" />
            <path d={`M${mountX - 1} ${ceilingY + 3}V${y}`} stroke="#d3cdd9" strokeWidth="1.5" />
          </g>
        )
      })}
      <rect x={x} y={y} width={width} height={height} rx="4" fill="#302936" stroke="#91859e" strokeWidth="2" />
      <rect x={x + 6} y={y + 6} width={width - 12} height={height - 15} rx="1" fill="#08070b" />
      <path d={`M${x + 7} ${y + 7}h${width - 14}v${height * 0.15}Z`} fill="#d1c5dc" opacity="0.035" />
      <g role="timer" aria-label={`Local time ${localTime}`} aria-live="off">
        <text x={x + width / 2} y={y + (height - 9) / 2} textAnchor="middle" dominantBaseline="central" fill="#d8bae9" fontFamily="inherit" fontSize={width * 0.13} style={{ fontVariantNumeric: 'tabular-nums' }}>{localTime}</text>
      </g>
      <circle cx={x + width - 10} cy={y + height - 5} r="1.5" fill="#58515f" />
    </g>
  )
}

export default HangingTV
