// Where everything stands on the island, without Three.js. The page places its buttons from
// here, so they are ready before the 3D arrives and line up with the still picture.
export type Layout = 'wide' | 'tall'
export type Spot = readonly [x: number, y: number, z: number]

// Along and across the trail. The tall layout turns the island, so the trail climbs the screen.
const trail = [
  [-7.9, 1.75],
  [-4.75, -1.55],
  [-1.5, 1.95],
  [1.75, -1.6],
  [4.85, 1.9],
  [7.95, -1.35],
] as const

export const views = {
  wide: { aspect: 1.72, fov: 24, pitch: 0.74, distance: 34.5, target: [0, 0, -1.9] },
  tall: { aspect: 0.55, fov: 24, pitch: 0.94, distance: 51, target: [0, 0, -0.9] },
} as const

export function place(layout: Layout, along: number, across: number): Spot {
  return layout === 'wide' ? [along, 0, across] : [across * 0.98, 0, -along]
}

export const stops = {
  wide: trail.map(([u, v]) => place('wide', u, v)),
  tall: trail.map(([u, v]) => place('tall', u, v)),
}

// The next islands: across, away and size.
export const far = {
  wide: [
    [7.3, -11.6, 0.8],
    [-7.2, -12.4, 0.66],
  ],
  tall: [[0.9, -14.6, 0.72]],
}

// Three stepping stones between neighbors, with a little sway so the trail doesn't look ruled.
const between = 3
export function stones(layout: Layout): Spot[] {
  const pads = stops[layout]
  return pads.flatMap((from, i) => {
    const to = pads[i + 1]
    if (!to) return [from]
    const [dx, dz] = [to[0] - from[0], to[2] - from[2]]
    const steps = Array.from({ length: between }, (_, n): Spot => {
      const k = (n + 1) / (between + 1)
      const sway = Math.sin(k * Math.PI) * 0.3 * (i % 2 ? 1 : -1)
      const length = Math.hypot(dx, dz)
      return [from[0] + dx * k - (dz / length) * sway, 0, from[2] + dz * k + (dx / length) * sway]
    })
    return [from, ...steps]
  })
}
export const stoneOf = (stop: number) => stop * (between + 1)

// The same projection as the Three.js camera, in percentages of the frame.
export function project(layout: Layout, [x, y, z]: Spot) {
  const { aspect, fov, pitch, distance, target } = views[layout]
  const [s, c] = [Math.sin(pitch), Math.cos(pitch)]
  const [dx, dy, dz] = [x - target[0], y - target[1] - distance * s, z - target[2] - distance * c]
  const depth = -dy * s - dz * c
  const half = depth * Math.tan((fov * Math.PI) / 360)
  return {
    left: 50 + (dx / (half * aspect)) * 50,
    top: 50 - ((dy * c - dz * s) / half) * 50,
  }
}
