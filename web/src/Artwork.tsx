export function Logo() {
  return (
    <svg className="logo" width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" rx="11" fill="#075e56" />
      <path d="M8 12l8 4v13l-8-4z" fill="#88e6cb" />
      <path d="M19 16l9-5v13l-9 5z" fill="white" />
      <path d="M10 9l8-4 8 4-8 4z" fill="#c8f9ec" />
    </svg>
  )
}

export function Artwork() {
  return (
    <svg viewBox="0 0 260 142" className="artwork" fill="none" aria-hidden="true">
      <defs>
        <pattern id="dots" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#b8d8d2" />
        </pattern>
        <linearGradient id="paper" x2="0.8" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#d3f4e9" />
        </linearGradient>
        <linearGradient id="cover" x2="0.3" y2="1">
          <stop stopColor="#51c6af" />
          <stop offset="1" stopColor="#087568" />
        </linearGradient>
      </defs>
      <ellipse cx="130" cy="72" rx="118" ry="62" fill="url(#dots)" />
      <ellipse cx="131" cy="123" rx="71" ry="8" fill="#e3f5ef" />
      <g stroke="#14675d" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
        <path d="M60 55l70 20 70-20v52l-70 19-70-19z" fill="url(#cover)" />
        <path d="M66 49l64 17 64-17v53l-64 18-64-18z" fill="#a2e6d5" />
        <path
          d="M71 42q33-1 59 21 26-22 59-21v55q-34-1-59 19-25-20-59-19z"
          fill="url(#paper)"
        />
        <path
          d="M130 63v53M81 56q23 2 39 15M81 66q21 2 39 15M81 76q18 2 29 9M141 71q15-13 38-15M141 81q18-13 38-15M141 91q14-10 25-12"
          stroke="#66afa0"
        />
      </g>
      <path d="M130 6q3 23 23 25-20 3-23 23-3-20-23-23 20-2 23-25" fill="#07816e" />
      <path
        d="M163 12q1 10 10 11-9 1-10 11-1-10-11-11 10-1 11-11M48 72q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10"
        fill="#56bca1"
      />
      <path
        d="M213 40v12m-6-6h12M65 22v10m-5-5h10"
        stroke="#379e8a"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
