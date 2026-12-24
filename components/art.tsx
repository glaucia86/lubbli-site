const icons = {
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
export const places = [
  <svg viewBox="0 0 100 100" strokeLinecap="round" aria-hidden="true">
    <ellipse cx="50" cy="79" rx="39" ry="9" fill="#35224e24" />
    <path fill="#ffebb6" d="M50 10C22 10 2 81 50 81s28-71 0-71" />
    <g fill="#2fc0b5">
      <circle cx="49" cy="26" r="7" />
      <circle cx="32" cy="54" r="8" />
      <ellipse cx="64" cy="61" rx="10" ry="8" />
    </g>
    <path d="M38 30q-6 5-8 12" stroke="#fff" strokeWidth="6" />
  </svg>,
  <svg viewBox="0 0 100 100" strokeLinecap="round" aria-hidden="true">
    <ellipse cx="50" cy="79" rx="39" ry="9" fill="#35224e24" />
    <path stroke="#78422a" d="M53 41 48 16" strokeWidth="6" />
    <path fill="#469d47" d="M51 29Q54 4 79 12 73 30 51 29" />
    <path fill="#f64c45" d="M50 34C15 14 6 56 33 80Q40 85 50 80C80 94 98 17 58 31Z" />
    <path stroke="#ffbb9f" d="M31 43q-5 5-4 13" strokeWidth="6" />
  </svg>,
  <svg viewBox="0 0 100 100" strokeLinecap="round" aria-hidden="true">
    <ellipse cx="50" cy="79" rx="39" ry="9" fill="#35224e24" />
    <path fill="#45a0c7" d="M10 75q12-6 26 0t27 0q13-5 27 0v8H10Z" />
    <path fill="none" d="M12 63Q50 9 88 63" stroke="#a25535" strokeWidth="13" />
    <path fill="none" d="M12 57Q50 3 88 57" stroke="#ffcd73" strokeWidth="9" />
    <path stroke="#a25535" d="M15 36v33m70-33v33" strokeWidth="9" />
    <path fill="none" d="M16 34Q50 2 84 34" stroke="#b56744" strokeWidth="5" />
  </svg>,
  <svg viewBox="0 0 100 100" strokeLinecap="round" aria-hidden="true">
    <ellipse cx="50" cy="79" rx="39" ry="9" fill="#35224e24" />
    <path fill="#fff3bd" d="M23 38h54v42H23Z" />
    <path fill="#f3755e" d="M12 40 50 9l38 31q3 6-5 6H17q-8 0-5-6" />
    <path fill="#5b3b98" d="M40 80V64c0-14 20-14 20 0v16" />
    <circle cx="50" cy="33" r="7" fill="#fff" />
    <circle cx="55" cy="68" r="2" fill="#ffcf30" />
  </svg>,
]
export const trail = (
  <svg className="path" aria-hidden="true" viewBox="0 0 1000 180" preserveAspectRatio="none">
    <path
      d="M112 73C251 -64 240 222 418 102S590 29 690 75S819 198 888 124"
      fill="none"
      stroke="#fff9eb"
      strokeWidth="13"
      strokeDasharray="5 25"
      strokeLinecap="round"
    />
  </svg>
)
export const wave = (
  <svg className="wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
    <path fill="var(--cream)" d="M0 35Q160 3 310 26T650 47T1040 26T1440 36V80H0Z" />
  </svg>
)
