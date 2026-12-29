type Drink = 'water' | 'juice'

export function Cup({ drink }: { drink: Drink }) {
  const water = drink === 'water'
  return (
    <svg className="picnic-cup" viewBox="0 0 108 108" aria-hidden="true">
      <ellipse cx="53" cy="99" rx="37" ry="5" fill="#39217125" />
      <path d="M20 26h66l-7 62q-1 12-25 12T28 88z" fill="#ebfbff" stroke="#74a9ce" strokeWidth="3" />
      <path
        d="M48 69L36 12 18 7"
        fill="none"
        stroke={water ? '#8256ed' : '#ee4760'}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="8"
      />
      <path d="M25 9l7 2m6 8 1 6" stroke="white" strokeWidth="8" />
      <path d="M26 45q25-11 55 0l-6 42q-1 8-22 8T32 87z" fill={water ? '#28bafa' : '#ff970f'} />
      <ellipse cx="53.5" cy="45" rx="27.5" ry="6.5" fill={water ? '#8aefff' : '#ffdd49'} />
      <path d="M23 26h61" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <path d="M31 36l6 43" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".6" />
      {water ? (
        <g fill="#97efff" stroke="#edffff" strokeWidth="2">
          <circle cx="52" cy="73" r="6" />
          <circle cx="65" cy="60" r="4" />
          <circle cx="49" cy="56" r="2.5" />
          <circle cx="64" cy="84" r="2" />
        </g>
      ) : (
        <g>
          <circle cx="81" cy="30" r="20" fill="#ff970f" />
          <circle cx="81" cy="30" r="16" fill="#ffd54e" stroke="#fff5cd" strokeWidth="3" />
          <path d="M81 15v30M66 30h30M70 19l22 22m0-22L70 41" stroke="#fff5cd" strokeWidth="2.5" />
          <path d="M81 11Q68 15 61 3Q77-1 81 11" fill="#238558" />
        </g>
      )}
    </svg>
  )
}
