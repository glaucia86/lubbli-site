const icons = {
  house: <path d="M3 10 12 2l9 8v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z" />,
  phone: <path d="M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2Zm4 16h2M10 5h4" />,
  heart: <path d="M12 21C9 18 2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-7 10-10 13Z" />,
  map: <path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17" />,
  water: <path fill="#4bc5ff" d="M12 2C11 4 5 11 5 15a7 7 0 0 0 14 0c0-4-6-11-7-13ZM9 15q0 2 2 3" />,
  send: <path d="M21 3 10 14M21 3l-7 18-4-7-7-4Z" />,
  next: <path d="M3 12h18m-7-7 7 7-7 7" />,
  rest: <path fill="currentColor" d="M21 14a10 10 0 0 1-11-11 9.5 9.5 0 1 0 11 11Z" />,
  help: (
    <>
      <path d="M9 18h6c0-5 4-5 4-10a7 7 0 0 0-14 0c0 5 4 5 4 10Zm1 4h4M12 18v-7m-2-1 2 2 2-2" />
    </>
  ),
  check: <path d="M4 12l5 5 11-11" strokeWidth="3.4" />,
  book: <path d="M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15" />,
  muted: (
    <>
      <path d="m11 4-5.2 5H2v6h3.8l5.2 5zM16 9l6 6m0-6-6 6" />
    </>
  ),
  volume: (
    <>
      <path d="M11 4 5.8 9H2v6h3.8L11 20z" fill="currentColor" />
      <path d="M15.7 8.3a5.3 5.3 0 0 1 0 7.4M18.9 5a9.7 9.7 0 0 1 0 14" />
    </>
  ),
  down: (
    <>
      <path d="m6 9 6 6 6-6" />
    </>
  ),
  music: (
    <>
      <path d="M9 17V6l12-3v11M9 10l12-3" />
      <ellipse cx="5.8" cy="17.5" rx="3.2" ry="2.8" fill="currentColor" />
      <ellipse cx="17.8" cy="14.7" rx="3.2" ry="2.8" fill="currentColor" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9.6" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9.5" />
      <path d="M3 12h18" />
    </>
  ),
  menu: (
    <>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </>
  ),
  replay: (
    <>
      <path d="M3.7 4v6h6M4 10C5 3 16 1 20 9a8.5 8.5 0 1 1-16 6" />
    </>
  ),
  pause: (
    <>
      <path d="M8 6v12m8-12v12" strokeWidth="5" />
    </>
  ),
  play: (
    <>
      <path
        d="M5 4.5Q5 1.7 7.7 3L21 10.5Q23.2 12 21 13.5L7.7 21Q5 22.3 5 19.6Z"
        strokeWidth=".8"
        fill="currentColor"
      />
    </>
  ),
  arrow: (
    <>
      <path d="M12 3v18m-7-7 7 7 7-7" />
    </>
  ),
  table: (
    <>
      <path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M7 9l5-3 5 3v6l-5 3-5-3Z M7 9l5 3 5-3m-5 3v6" />
    </>
  ),
  star: (
    <>
      <path
        d="m12 2 3.1 6.2 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21 7 14.1 2 9.2l6.9-1Z"
        fill="#ffce49"
        stroke="#b27a1c"
        strokeWidth="1"
      />
    </>
  ),
  shield: (
    <>
      <path d="M12 2 3 6v5q0 8 9 11 9-3 9-11V6Z M8 12l3 3 5-6" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12M6 18 18 6" />
    </>
  ),
  jump: (
    <>
      <path d="M3 20q9 2.4 18 0M12 15V3M5 10l7-7 7 7" />
      <path d="M4 15v2m16-2v2" strokeWidth="1.7" />
    </>
  ),
  spin: (
    <>
      <path d="m10 3 4 4-4 4m4-4C7 6 2 9 2 12c0 3 5 5 10 5s10-2 10-5c0-1.3-1-2.5-2.5-3.4M12 21v-7" />
    </>
  ),
}
export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {icons[name]}
    </svg>
  )
}
export const wave = (
  <svg className="wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
    <path fill="var(--wave-fill, var(--cream))" d="M0 35Q160 3 310 26T650 47T1040 26T1440 36V80H0Z" />
  </svg>
)
