import type { Thing } from '../scene/story-steps'
import { Cup } from './two-cups'

const leaf = (
  <svg viewBox="0 0 108 108" aria-hidden="true">
    <path d="M54 6C82 24 90 58 54 92 18 58 26 24 54 6Z" fill="#62d433" />
    <path d="M54 6c28 18 36 52 0 86Z" fill="#37b64f" />
    <path
      d="M54 24v78M54 46 38 34m16 26L36 50m18-4 16-12M54 60l18-10m-18 26 14-9M54 76l-14-9"
      fill="none"
      stroke="#1c8f45"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  </svg>
)
const flower = (
  <svg viewBox="0 0 108 108" aria-hidden="true">
    <path d="M54 52v50" stroke="#2f9d50" strokeWidth="7" strokeLinecap="round" />
    <path d="M56 88q22-20 34-6-14 16-34 6" fill="#57c25a" />
    <g fill="#ff7fae">
      {[0, 60, 120, 180, 240, 300].map((turn) => (
        <ellipse key={turn} cx="54" cy="22" rx="13.5" ry="16" transform={`rotate(${turn} 54 42)`} />
      ))}
    </g>
    <circle cx="54" cy="42" r="13.5" fill="#ffc928" />
  </svg>
)

export function ThingArt({ thing }: { thing: Thing }) {
  if (thing === 'leaf') return leaf
  if (thing === 'flower') return flower
  return <Cup drink={thing} />
}

export const footprint = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 10.5c4 0 6.6 3 6.6 6.2S16 21.5 12 21.5s-6.6-1.6-6.6-4.8S8 10.5 12 10.5Z" />
    <ellipse cx="5.2" cy="8.6" rx="2.3" ry="3.2" transform="rotate(-24 5.2 8.6)" />
    <ellipse cx="12" cy="5.6" rx="2.5" ry="3.5" />
    <ellipse cx="18.8" cy="8.6" rx="2.3" ry="3.2" transform="rotate(24 18.8 8.6)" />
  </svg>
)
