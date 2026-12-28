import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { far, place, stoneOf, stones, stops, views, type Layout, type Spot } from './island-map'
import { badge, clamp, smooth } from './teacher'
import { makeDino } from './dino'
import { disposeScene } from './dispose'

const { PI, sin, cos, abs, min, max, hypot, atan2 } = Math
const TAU = PI * 2
const hopTime = 330
const dropTime = 1100
const size = 0.6

// One mesh for the whole play set. Colors live in the vertices, so the island is a single draw.
function makeSet() {
  const parts: T.BufferGeometry[] = []
  const ball = new T.SphereGeometry(1, 16, 12)
  const bead = new T.SphereGeometry(1, 9, 7)
  const drum = new T.CylinderGeometry(1, 1, 1, 24)
  const cone = new T.CylinderGeometry(0.72, 1, 1, 12)
  const at = new T.Object3D()
  function add(geometry: T.BufferGeometry, color: string, matrix?: T.Matrix4) {
    const part = geometry.clone()
    if (matrix) part.applyMatrix4(matrix)
    part.deleteAttribute('uv')
    const tint = new T.Color(color)
    const count = part.getAttribute('position').count
    if (!part.index) part.setIndex(Array.from({ length: count }, (_, i) => i))
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) tint.toArray(colors, i * 3)
    part.setAttribute('color', new T.BufferAttribute(colors, 3))
    parts.push(part)
  }
  function put(
    geometry: T.BufferGeometry,
    color: string,
    [x, y, z]: Spot,
    [w, h, d]: Spot = [1, 1, 1],
    [rx, ry, rz]: Spot = [0, 0, 0],
  ) {
    at.position.set(x, y, z)
    at.scale.set(w, h, d)
    at.rotation.set(rx, ry, rz)
    at.updateMatrix()
    add(geometry, color, at.matrix)
  }
  return {
    add,
    put,
    ball: (color: string, p: Spot, s: Spot, r?: Spot) =>
      put(max(...s) < 0.2 ? bead : ball, color, p, s, r),
    drum: (color: string, p: Spot, s: Spot, r?: Spot) => put(drum, color, p, s, r),
    cone: (color: string, p: Spot, s: Spot, r?: Spot) => put(cone, color, p, s, r),
    build() {
      const geometry = mergeGeometries(parts)
      for (const part of [...parts, ball, bead, drum, cone]) part.dispose()
      return geometry
    },
  }
}
type PlaySet = ReturnType<typeof makeSet>

function outline(layout: Layout, grow: number) {
  const power = (n: number) => Math.sign(n) * abs(n) ** 0.72
  const points = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * TAU
    const bend = 1 + 0.035 * sin(3 * a + 0.6) + 0.03 * cos(5 * a)
    const [x, , z] = place(
      layout,
      (10.05 * bend + grow) * power(cos(a)),
      (4.55 * bend + grow) * power(sin(a)),
    )
    return new T.Vector2(x, -z)
  })
  return new T.Shape(new T.SplineCurve([...points, points[0]]).getPoints(150))
}

function slab(shape: T.Shape, top: number, depth: number, bevel: number) {
  const geometry = new T.ExtrudeGeometry(shape, {
    depth,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 1,
  })
  geometry.rotateX(-PI / 2)
  geometry.translate(0, top - depth - bevel, 0)
  return geometry
}

const apples = [
  [-0.62, 1.3, 0.48],
  [-0.12, 1.42, 0.6],
  [0.5, 1.2, 0.6],
  [0.28, 1.86, 0.55],
  [-0.36, 1.86, 0.5],
  [0.8, 1.52, 0.36],
]
function tree(set: PlaySet, x: number, z: number, s: number, fruit = false) {
  set.ball('#6fb34f', [x, 0.01, z], [0.85 * s, 0.03, 0.6 * s])
  set.cone('#a9683c', [x, 0.5 * s, z], [0.2 * s, 1.1 * s, 0.2 * s])
  set.ball('#3fa765', [x - 0.38 * s, 1.35 * s, z], [0.62 * s, 0.56 * s, 0.58 * s])
  set.ball('#4bb86a', [x + 0.42 * s, 1.3 * s, z + 0.08], [0.6 * s, 0.53 * s, 0.56 * s])
  set.ball('#6bcc68', [x, 1.75 * s, z + 0.04], [0.68 * s, 0.6 * s, 0.62 * s])
  if (!fruit) return
  const r = 0.155 * s
  for (const [fx, fy, fz] of apples) set.ball('#ff4d4f', [x + fx * s, fy * s, z + fz * s], [r, r, r])
}

function palm(set: PlaySet, x: number, z: number, s: number, lean: number) {
  set.ball('#e6bb6c', [x, 0.01, z], [0.7 * s, 0.03, 0.45 * s])
  for (let i = 0; i < 5; i++) {
    const bend = lean * (i / 5) ** 2
    const color = i % 2 ? '#b97a48' : '#a5683b'
    set.cone(color, [x + bend, (0.2 + i * 0.36) * s, z], [0.17 * s, 0.4 * s, 0.17 * s])
  }
  const top = x + lean
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.3
    set.ball(
      i % 2 ? '#2fa35f' : '#54c365',
      [top + cos(a) * 0.52 * s, 1.94 * s, z + sin(a) * 0.52 * s],
      [0.62 * s, 0.09 * s, 0.22 * s],
      [0, -a, -0.38],
    )
  }
  const r = 0.13 * s
  for (const side of [-1, 1])
    set.ball('#ffad37', [top + side * 0.14 * s, 1.8 * s, z + 0.16 * s], [r, r, r])
}

function flower(set: PlaySet, x: number, z: number, color: string) {
  set.drum('#41994b', [x, 0.14, z], [0.03, 0.28, 0.03])
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU
    set.ball(color, [x + 0.13 * sin(a), 0.33 + 0.1 * cos(a), z], [0.095, 0.095, 0.06])
  }
  set.ball('#ffbf19', [x, 0.33, z + 0.05], [0.075, 0.075, 0.05])
}

const speckles = [
  [-0.55, 0.3, 0.16],
  [0.35, 0.62, 0.15],
  [0.15, 0.05, 0.19],
  [0.95, 0.25, 0.14],
  [-0.35, 0.82, 0.11],
  [-0.75, -0.2, 0.13],
]
// The six places, in trail order. Each stands behind its stone, clear of the word in front.
const places: ((set: PlaySet, x: number, z: number) => void)[] = [
  function nest(set, x, z) {
    set.ball('#d99a4e', [x, 0.12, z], [0.98, 0.24, 0.74])
    set.ball('#f3c778', [x, 0.25, z], [0.76, 0.16, 0.55])
    set.ball('#fff1d2', [x, 0.98, z], [0.6, 0.8, 0.58])
    for (const [a, h, r] of speckles) {
      const wide = Math.sqrt(1 - h * h)
      set.ball(
        '#3fc4b0',
        [x + 0.59 * wide * sin(a), 0.98 + 0.79 * h, z + 0.57 * wide * cos(a)],
        [r, r * 1.2, 0.05],
        [-h, a, 0],
      )
    }
    for (const side of [-1, 1]) flower(set, x + side * 0.98, z + 0.42, '#fffdf2')
  },
  function drinks(set, x, z) {
    set.drum('#c98a55', [x, 0.42, z], [0.16, 0.84, 0.16])
    set.drum('#ffcd75', [x, 0.86, z], [1.02, 0.14, 0.66])
    for (const [dx, liquid, straw] of [
      [-0.44, '#35bdf2', '#8256ed'],
      [0.44, '#ff9b1f', '#ee4760'],
    ] as const) {
      set.drum(liquid, [x + dx, 1.28, z], [0.29, 0.7, 0.29])
      set.drum('#f3fcff', [x + dx, 1.66, z], [0.33, 0.1, 0.33])
      set.drum(straw, [x + dx + 0.12, 1.95, z], [0.05, 0.72, 0.05], [0, 0, -0.25])
    }
  },
  (set, x, z) => tree(set, x, z, 1.18, true),
  function pond(set, x, z) {
    set.ball('#e9ef90', [x, 0, z], [1.42, 0.05, 0.84])
    set.ball('#9af7f0', [x, 0.02, z], [1.27, 0.05, 0.72])
    set.ball('#2fb4e6', [x, 0.04, z], [1.1, 0.045, 0.58])
    const plank = new RoundedBoxGeometry(0.27, 0.12, 0.62, 2, 0.04)
    for (let i = -4; i <= 4; i++) {
      const color = i % 2 ? '#ffb547' : '#ffcc68'
      set.put(plank, color, [x + i * 0.29, 0.62 - 0.026 * i * i, z - 0.3], [1, 1, 1], [0, 0, -0.085 * i])
    }
    for (const side of [-1, 1]) {
      set.drum('#af6137', [x + side * 1.2, 0.42, z - 0.02], [0.08, 0.84, 0.08])
      set.ball('#ffdb82', [x + side * 1.2, 0.88, z - 0.02], [0.12, 0.12, 0.12])
    }
  },
  function stage(set, x, z) {
    set.drum('#6a3bdc', [x, 0.11, z], [1.2, 0.22, 0.86])
    set.drum('#ffd957', [x, 0.23, z], [1.04, 0.04, 0.72])
    set.drum('#ff8db3', [x, 0.26, z], [0.74, 0.04, 0.5])
    set.drum('#8df0dc', [x, 0.29, z], [0.42, 0.04, 0.27])
    for (const side of [-1, 1]) {
      set.drum('#592cce', [x + side * 0.3, 1.2, z], [0.06, 1.15, 0.06])
      set.ball('#592cce', [x + side * 0.3 - 0.15, 0.68, z], [0.23, 0.18, 0.18], [0, 0, 0.35])
    }
    set.put(new RoundedBoxGeometry(0.72, 0.24, 0.13, 2, 0.05), '#592cce', [x, 1.73, z])
  },
  function chest(set, x, z) {
    set.put(new RoundedBoxGeometry(1.7, 0.92, 1.05, 3, 0.12), '#ffcd55', [x, 0.46, z])
    set.put(new RoundedBoxGeometry(1.5, 0.1, 0.86, 1, 0.04), '#8b4a24', [x, 0.9, z])
    const lid = new RoundedBoxGeometry(1.82, 0.22, 1.1, 3, 0.08)
    set.put(lid, '#8650ec', [x, 1.42, z - 0.62], [1, 1, 1], [1.08, 0, 0])
    set.ball('#62d433', [x + 0.1, 1.2, z], [0.6, 0.13, 0.32], [0.5, 0.2, 0.55])
    set.ball('#29a857', [x + 0.14, 1.2, z + 0.06], [0.5, 0.05, 0.05], [0.5, 0.2, 0.55])
    set.add(badge(), '#fff3c4', new T.Matrix4().makeTranslation(x, 0.44, z + 0.53))
  },
]
// Behind the stones on the wide map. On the tall one, outside the bends of the trail.
const beside = {
  wide: [
    [-0.75, -1.45],
    [0, -1.5],
    [0.05, -1.75],
    [0, -1.5],
    [0, -1.8],
    [0.35, -1.5],
  ],
  tall: [
    [1.45, -0.95],
    [-1.55, -0.8],
    [1.5, -0.75],
    [-1.45, -0.85],
    [1.35, -0.85],
    [-0.1, -1.6],
  ],
}
// Along, across, size and lean.
const trees = {
  wide: [
    [-8.7, -1.3, 0.85],
    [-7, -2.7, 1],
    [-2.5, -3, 0.95],
    [-4.4, 2.9, 0.8],
    [4.7, -3, 0.95],
    [7.4, 2.7, 0.95],
  ],
  tall: [
    [-8.3, -2.5, 0.85],
    [-6.3, 3.3, 0.8],
    [-2.3, -3, 0.9],
    [0.6, 3.4, 0.85],
    [2.6, 2.1, 0.7],
    [4.7, -3.1, 0.9],
    [7.2, 2.6, 0.8],
  ],
}
const palms = {
  wide: [
    [-9.4, 1.2, 0.95, -0.35],
    [9.4, 1, 1, 0.4],
    [2, 3.8, 0.85, 0.3],
  ],
  tall: [
    [9, -2.3, 0.85, -0.35],
    [8.7, 2.9, 0.8, 0.35],
  ],
}
const flowers = {
  wide: [
    [-6.3, 0.7],
    [-3.1, 0.1],
    [-6, 3.1],
    [0.2, 3],
    [3.4, 0.4],
    [6.5, 0.4],
    [5.9, 3.3],
    [-0.4, -3.4],
    [6.6, -3],
  ],
  tall: [
    [-7.2, -0.6],
    [-4.9, 1.6],
    [-3.4, -1],
    [-0.2, -1.6],
    [0.1, 0.2],
    [3.4, 0.9],
    [6.4, -1.4],
    [-9.3, -1.6],
  ],
}
export function makeIsland(canvas: HTMLCanvasElement, layout: Layout) {
  const pad = document.createElement('canvas')
  pad.width = pad.height = 64
  const ink = pad.getContext('2d')
  if (!ink) throw new Error('Canvas 2D unavailable')
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene()
  const { aspect, fov, pitch, distance, target } = views[layout]
  const camera = new T.PerspectiveCamera(fov, aspect, 1, 120)
  camera.position.set(target[0], target[1] + distance * sin(pitch), target[2] + distance * cos(pitch))
  camera.lookAt(target[0], target[1], target[2])
  const key = new T.DirectionalLight(0xfff4e0, 2.05)
  key.position.set(-5, 11, 6)
  const rim = new T.DirectionalLight(0xffe9c4, 1.1)
  rim.position.set(5, 5, -8)
  scene.add(new T.HemisphereLight(0xf6fcff, 0xd7eeb0, 1.55), key, rim)

  // Shallow water and foam breathe around the shore.
  const [shallows, foam] = [
    { color: 0x8ff3f0, opacity: 0.55, grow: 1.35, y: -1.02 },
    { color: 0xffffff, opacity: 0.75, grow: 0.62, y: -1 },
  ].map(({ color, opacity, grow, y }) => {
    const geometry = new T.ShapeGeometry(outline(layout, grow))
    geometry.rotateX(-PI / 2)
    const sheet = new T.Mesh(
      geometry,
      new T.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false }),
    )
    sheet.position.y = y
    scene.add(sheet)
    return sheet
  })

  const set = makeSet()
  set.add(slab(outline(layout, 0.1), -0.45, 0.5, 0.12), '#d98f4f')
  set.add(slab(outline(layout, 0.14), -0.16, 0.18, 0.12), '#ffdd8d')
  set.add(slab(outline(layout, -0.62), 0, 0.1, 0.12), '#9bd766')
  stops[layout].forEach(([x, , z], i) => {
    const [dx, dz] = beside[layout][i]
    places[i](set, x + dx, z + dz)
  })
  for (const [u, v, s] of trees[layout]) {
    const [x, , z] = place(layout, u, v)
    tree(set, x, z, s)
  }
  for (const [u, v, s, lean] of palms[layout]) {
    const [x, , z] = place(layout, u, v)
    palm(set, x, z, s, lean)
  }
  flowers[layout].forEach(([u, v], i) => {
    const [x, , z] = place(layout, u, v)
    flower(set, x, z, i % 2 ? '#fffdf2' : '#ff8b93')
  })
  // The next islands wait beyond the clouds.
  for (const [x, z, s] of far[layout]) {
    set.ball('#d9a566', [x, -1.1, z], [3 * s, 0.6 * s, 1.5 * s])
    set.ball('#8ecf7a', [x, -0.75, z], [2.7 * s, 0.6 * s, 1.3 * s])
    set.ball('#74bd83', [x - 0.7 * s, 0.9 * s - 1, z], [1.15 * s, 1.5 * s, 0.9 * s])
    set.ball('#86cc8a', [x + 0.95 * s, 0.75 * s - 1, z + 0.2], [0.95 * s, s, 0.8 * s])
  }
  scene.add(
    new T.Mesh(
      set.build(),
      new T.MeshPhongMaterial({ vertexColors: true, shininess: 16, specular: 0x1a1a1c }),
    ),
  )

  const puff = new T.SphereGeometry(1, 18, 12)
  const cotton = new T.MeshPhongMaterial({ color: 0xffffff, emissive: 0x7fa6bf, shininess: 2 })
  const clouds = far[layout]
    .flatMap(([x, z, s]) => [
      [x - 2.4 * s, -0.5, z + 1.5 * s, s],
      [x + 2.2 * s, -0.65, z + 1.7 * s, 0.85 * s],
    ])
    .map(([x, y, z, s], i) => {
      const cloud = new T.Group()
      for (const [px, py, r] of [
        [-1.05, 0, 0.62],
        [-0.3, 0.32, 0.86],
        [0.55, 0.2, 0.74],
        [1.2, -0.05, 0.5],
      ]) {
        const part = new T.Mesh(puff, cotton)
        part.position.set(px, py, 0)
        part.scale.set(r, r * 0.82, r * 0.8)
        cloud.add(part)
      }
      cloud.position.set(x, y, z)
      cloud.scale.setScalar(s)
      scene.add(cloud)
      return { cloud, x, phase: i * 1.7 }
    })

  // Stepping stones light up with each star.
  const steps = stones(layout)
  const isPad = (i: number) => i % stoneOf(1) === 0
  const trail = new T.InstancedMesh(
    new T.CylinderGeometry(0.92, 1, 0.18, 28),
    new T.MeshPhongMaterial({ color: 0xffffff, shininess: 14, specular: 0x222222 }),
    steps.length,
  )
  const seat = new T.Object3D()
  function setStone(i: number, grow = 1) {
    const [x, , z] = steps[i]
    const r = (isPad(i) ? 0.86 : 0.33) * grow
    seat.position.set(x, isPad(i) ? 0.09 : 0.05, z)
    seat.scale.set(r, 1, r * 0.92)
    seat.updateMatrix()
    trail.setMatrixAt(i, seat.matrix)
  }
  const tones = {
    plain: new T.Color('#fff3d2'),
    lit: new T.Color('#ffcb3d'),
    next: new T.Color('#b79bff'),
  }
  steps.forEach((_, i) => {
    setStone(i)
    trail.setColorAt(i, tones.plain)
  })
  scene.add(trail)

  const dino = makeDino(true)
  dino.root.scale.setScalar(size)
  scene.add(dino.root)
  const glow = ink.createRadialGradient(32, 32, 1, 32, 32, 32)
  glow.addColorStop(0, 'rgba(32,44,43,.75)')
  glow.addColorStop(1, 'rgba(32,44,43,0)')
  ink.fillStyle = glow
  ink.fillRect(0, 0, 64, 64)
  const shade = new T.Mesh(
    new T.PlaneGeometry(2.1, 1.4),
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(pad), transparent: true, depthWrite: false }),
  )
  shade.rotation.x = -PI / 2
  scene.add(shade)

  let suggested: number | undefined
  let route = [0]
  let started = -Infinity
  let hop = hopTime
  let dropped = -Infinity
  let turn = -0.12

  const legs = () => route.length - 1
  const travelled = (now: number) => (legs() ? clamp((now - started) / (hop * legs())) * legs() : 0)

  // Leaves from the nearest stone, so a new tap halfway through never teleports the dinosaur.
  // Returns how long the walk takes.
  function go(stop: number, now: number) {
    const here = route[Math.round(travelled(now))]
    const goal = stoneOf(stop)
    const count = abs(goal - here)
    if (!count) return 0
    route = Array.from({ length: count + 1 }, (_, i) => here + i * Math.sign(goal - here))
    hop = min(hopTime, 2300 / count)
    started = now
    return hop * count
  }

  function pose(now: number) {
    const progress = travelled(now)
    const moving = progress < legs()
    const leg = Math.floor(progress)
    const a = steps[route[leg]]
    const b = steps[route[min(leg + 1, legs())]]
    const air = moving ? clamp((progress - leg - 0.12) / 0.76) : 0
    const flight = 4 * air * (1 - air)
    const x = a[0] + (b[0] - a[0]) * smooth(air)
    const z = a[2] + (b[2] - a[2]) * smooth(air)
    const drop = clamp((now - dropped) / dropTime)
    const fall = 1 - min(1, drop / 0.62)
    const squash = drop < 1 ? sin(PI * clamp((drop - 0.6) / 0.28)) : 0
    const t = now / 1000
    const beat = t % 9
    const wave = moving || drop < 1 ? 0 : smooth(clamp(min(beat - 6.4, 9 - beat) * 2.5))
    const heading = moving ? atan2(b[0] - a[0], b[2] - a[2] + 0.9) * 0.85 : -0.12
    turn += (heading - turn) * 0.22
    const reach = hypot(b[0] - a[0], b[2] - a[2]) > 1.2 ? 1.2 : 0.95
    dino.root.position.set(x, 0.18 + flight * reach + 9 * fall * fall, z)
    dino.root.rotation.y = turn
    dino.animate({
      t,
      hop: max(flight, fall > 0 ? 0.8 : 0),
      crouch: moving ? (1 - flight) * 0.5 : squash,
      look: moving ? 0 : 0.14 * sin(t * 0.9),
      tilt: moving ? 0 : 0.05 * sin(t * 1.4),
      blink: max(0, cos(t * 1.93 + 1.2)) ** 245,
      joy: moving ? 0.95 : 0.5 + 0.4 * wave,
      wave,
    })
    shade.position.set(x, 0.2, z + 0.04)
    shade.scale.setScalar(max(0.2, 1 - 0.25 * flight - 0.7 * fall))
    shade.material.opacity = 0.62 * (1 - 0.5 * flight) * (1 - fall)
  }

  return {
    go,
    busy: (now: number) => travelled(now) < legs() || now - dropped < dropTime,
    render(now: number) {
      const t = now / 1000
      shallows.scale.setScalar(1 + 0.007 * sin(t * 0.8))
      foam.scale.setScalar(1 + 0.009 * sin(t * 1.1 + 1))
      foam.material.opacity = 0.62 + 0.16 * sin(t * 1.1 + 1)
      for (const { cloud, x, phase } of clouds) cloud.position.x = x + 0.32 * sin(t * 0.25 + phase)
      if (suggested !== undefined) {
        setStone(stoneOf(suggested), 1.05 + 0.08 * sin(t * 3.4))
        trail.instanceMatrix.needsUpdate = true
      }
      pose(now)
      renderer.render(scene, camera)
    },
    drop(now: number) {
      dropped = now
    },
    stand(stop: number) {
      route = [stoneOf(stop)]
    },
    // A star lights its stone and the way on. The suggested stop breathes in purple.
    show(stars: readonly number[], next?: number) {
      if (suggested !== undefined) setStone(stoneOf(suggested))
      suggested = next
      steps.forEach((_, i) => {
        const stop = Math.floor(i / stoneOf(1))
        const tone = stars.includes(stop) ? 'lit' : isPad(i) && stop === next ? 'next' : 'plain'
        trail.setColorAt(i, tones[tone])
      })
      trail.instanceMatrix.needsUpdate = true
      if (trail.instanceColor) trail.instanceColor.needsUpdate = true
    },
    resize(sharpness = 2) {
      const { clientWidth: width, clientHeight: height } = canvas
      if (!width || !height) return
      renderer.setPixelRatio(min(devicePixelRatio || 1, sharpness, 1900 / width))
      renderer.setSize(width, height, false)
      // The frame with the whole trail fits inside the canvas. Sea and sky fill the rest.
      camera.aspect = width / height
      const margin = max(1, aspect / camera.aspect)
      camera.fov = (Math.atan(Math.tan((fov * PI) / 360) * margin) * 360) / PI
      camera.updateProjectionMatrix()
    },
    ready: () => renderer.compileAsync(scene, camera),
    renderer,
    scene,
    dino: dino.root,
    dispose: () => disposeScene(scene, renderer),
  }
}
export type Island = ReturnType<typeof makeIsland>
