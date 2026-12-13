function StationPosts() {
  return (
    <svg className="station-foreground-posts" viewBox="0 0 1200 760" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="station-post-metal">
          <stop stopColor="#716b7a" />
          <stop offset="0.3" stopColor="#dedbe3" />
          <stop offset="0.65" stopColor="#a19aa9" />
          <stop offset="1" stopColor="#5c5465" />
        </linearGradient>
      </defs>
      {[165, 1035].map((x) => (
        <g key={x}>
          <path d={`M${x + 12} 0h14v612h-14Z`} fill="#211829" opacity="0.25" />
          <path d={`M${x - 20} 606h40v12h-40Z`} fill="#62596d" />
          <path d={`M${x - 12} 0h24v612h-24Z`} fill="url(#station-post-metal)" />
          <path d={`M${x - 6} 0v609`} stroke="#efecf3" strokeWidth="2" opacity="0.6" />
        </g>
      ))}
    </svg>
  )
}

export default StationPosts
