import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { makeSet, slab, tree, palm, flower as smallFlower } from './play-set'
import type { Spot } from './island-map'
import type { Drink, Item, Thing } from './story-steps'

const { PI, sin, cos } = Math
const TAU = PI * 2

export const paint = () =>
  new T.MeshPhongMaterial({ vertexColors: true, shininess: 18, specular: 0x1a1a1c })

// Where the story happens. The grass is Y=0 and +Z faces the family.
export const spots = {
  nest: [-0.62, 0, -0.45],
  baby: [1.78, 0, 0.1],
  robot: [-2.42, 0, -1.05],
  shell: [0.8, 0, -1.95],
  basket: [2.95, 0, 1.15],
  door: [0.36, 0.02, 0.62],
} satisfies Record<string, Spot>
export const stump = 0.42
export const pads: readonly Spot[] = [
  [-1.72, stump, 1.95],
  [1.12, stump, 2.05],
]

function ellipse(rx: number, rz: number) {
  const shape = new T.Shape()
  shape.absellipse(0, 0, rx, rz, 0, TAU, false, 0)
  return new T.Shape(shape.getPoints(64))
}

// Everything that never moves is one mesh, so the whole meadow is a single draw.
export function makeMeadow() {
  const set = makeSet()
  set.add(slab(ellipse(5.05, 3.45), -0.46, 0.42, 0.13), '#c98246')
  set.add(slab(ellipse(5.1, 3.5), -0.15, 0.2, 0.13), '#ffdd8d')
  set.add(slab(ellipse(4.68, 3.1), 0, 0.12, 0.12), '#9bd766')
  set.ball('#8acb59', [-2.7, -0.02, 1.5], [1.25, 0.05, 0.62])
  set.ball('#aee27a', [2.4, -0.02, -1.2], [1.4, 0.05, 0.7])
  tree(set, -4, -1.05, 0.95)
  tree(set, -1.9, -2.55, 0.85)
  tree(set, 2.55, -2.1, 1, true)
  palm(set, 4.35, -0.55, 0.95, 0.35)
  for (const [x, z, color] of [
    [-3.75, 0.95, '#ff8b93'],
    [-2.6, 2.05, '#fffdf2'],
    [3.6, 0.35, '#fffdf2'],
    [1.2, -1.35, '#ff8b93'],
    [2.55, 2.2, '#ff8b93'],
  ] as const)
    smallFlower(set, x, z, color)
  for (const [x, z, s] of [
    [-3.35, 1.7, 0.2],
    [-3.05, 1.82, 0.13],
    [3.75, 1.55, 0.17],
  ])
    set.ball('#fff4d1', [x, 0.05, z], [s, s * 0.62, s * 0.8])
  // Two tree stumps hold whatever the dinosaur might ask for.
  for (const [x, , z] of pads) {
    set.drum('#a9683c', [x, stump / 2 - 0.02, z], [0.68, stump, 0.6])
    set.drum('#f6d699', [x, stump - 0.02, z], [0.63, 0.05, 0.55])
    set.drum('#e0b06d', [x, stump - 0.012, z], [0.42, 0.05, 0.36])
    set.drum('#f6d699', [x, stump - 0.004, z], [0.34, 0.05, 0.29])
  }
  // Straw around an empty hollow. The child adds the rest.
  const straw = new T.SphereGeometry(1, 10, 7)
  const [nx, , nz] = spots.nest
  set.ball('#c98a3c', [nx, 0.03, nz], [1.35, 0.1, 1.2])
  for (const [count, radius, y, color, offset] of [
    [18, 1.3, 0.14, '#ffcf69', 0],
    [16, 1.18, 0.3, '#f0b647', 0.5],
    [14, 1.08, 0.43, '#ffda7d', 0.2],
  ] as const)
    for (let i = 0; i < count; i++) {
      const a = ((i + offset) / count) * TAU
      const wobble = 0.5 + 0.5 * sin(i * 12.9 + radius * 40)
      set.put(
        straw,
        color,
        [nx + sin(a) * radius, y + 0.05 * wobble, nz + cos(a) * radius * 0.9],
        [0.46 + 0.08 * wobble, 0.1, 0.13],
        [0.25 * (wobble - 0.5), a + 0.3 * (wobble - 0.5), 0.2 * (wobble - 0.5)],
      )
    }
  straw.dispose()
  return new T.Mesh(set.build(), paint())
}

function leaf() {
  const set = makeSet()
  set.ball('#62d433', [0, 0.72, 0], [0.42, 0.66, 0.09])
  set.ball('#37b64f', [0.13, 0.7, 0.012], [0.28, 0.58, 0.09])
  set.drum('#1c8f45', [0, 0.6, 0.075], [0.028, 1.15, 0.03])
  for (const [y, side] of [
    [0.5, -1],
    [0.62, 1],
    [0.8, -1],
    [0.92, 1],
  ])
    set.drum('#1c8f45', [side * 0.13, y, 0.082], [0.02, 0.3, 0.02], [0, 0, -side * 0.95])
  return set.build()
}

function flower() {
  const set = makeSet()
  set.drum('#2f9d50', [0, 0.4, 0], [0.045, 0.8, 0.045])
  set.ball('#57c25a', [0.17, 0.32, 0], [0.2, 0.07, 0.1], [0, 0, 0.5])
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU
    set.ball('#ff7fae', [0.25 * sin(a), 0.94 + 0.25 * cos(a), 0], [0.17, 0.17, 0.08])
  }
  set.ball('#ffc928', [0, 0.94, 0.06], [0.17, 0.17, 0.1])
  return set.build()
}

export function makeItem(item: Item, material: T.Material) {
  return new T.Mesh(item === 'leaf' ? leaf() : flower(), material)
}

// The meadow stands this far above whatever holds it.
export const under = 1.14

// A family table with a few things from home, so the island reads as a toy on top of it.
export function makeTable() {
  const set = makeSet()
  set.add(slab(ellipse(11.6, 8.6), -under - 0.16, 0.5, 0.16), '#c78a4c')
  set.add(slab(ellipse(11.5, 8.5), -under, 0.12, 0.12), '#e9b679')
  // A few long, thin strokes for the grain of the wood.
  for (const [x, z, long] of [
    [-6.4, 3.4, 2.6],
    [5.2, 4.6, 2.2],
    [-1.2, 5.6, 3.2],
    [7.6, -1.6, 1.9],
    [-8, 0.6, 1.7],
  ])
    set.ball('#dca566', [x, -under, z], [long, 0.012, 0.07])
  for (const [x, z, turn, color] of [
    [5.9, 2.5, 0.5, '#f5c542'],
    [6.5, 2.1, 0.62, '#5fc6b4'],
  ] as const) {
    set.drum(color, [x, -under + 0.14, z], [0.13, 3, 0.13], [0, turn, PI / 2])
    set.ball('#7a4a2a', [x - 1.55 * cos(turn), -under + 0.14, z + 1.55 * sin(turn)], [0.12, 0.1, 0.1])
  }
  const block = new RoundedBoxGeometry(1.05, 1.05, 1.05, 2, 0.12)
  set.put(block, '#ef7f6d', [-6.3, -under + 0.52, -0.6], [1, 1, 1], [0, 0.4, 0])
  block.dispose()
  return new T.Mesh(set.build(), paint())
}

// Water has bubbles and juice has a slice of orange, so color is never the only clue.
export function makeCup(drink: Drink, material: T.Material) {
  const cup = new T.Group()
  const water = drink === 'water'
  const liquid = new T.Mesh(
    new T.CylinderGeometry(0.33, 0.265, 0.62, 26),
    new T.MeshPhongMaterial({
      color: water ? 0x35bdf2 : 0xff9410,
      emissive: water ? 0x06344a : 0x5a2600,
      shininess: 50,
      specular: 0x444444,
    }),
  )
  liquid.geometry.translate(0, 0.31, 0)
  liquid.position.y = 0.07
  const glass = new T.Mesh(
    new T.CylinderGeometry(0.385, 0.3, 0.84, 28, 1, true),
    new T.MeshPhongMaterial({
      color: 0xe9fbff,
      transparent: true,
      opacity: 0.2,
      shininess: 90,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  )
  glass.position.y = 0.44
  const set = makeSet()
  set.drum('#e4f7ff', [0, 0.035, 0], [0.31, 0.07, 0.31])
  const lip = new T.TorusGeometry(0.385, 0.032, 8, 30)
  set.put(lip, '#ffffff', [0, 0.86, 0], [1, 1, 1], [PI / 2, 0, 0])
  lip.dispose()
  set.drum(water ? '#8256ed' : '#ee4760', [0.13, 0.86, -0.03], [0.042, 1.02, 0.042], [0, 0, -0.24])
  if (water)
    for (const [x, y, r] of [
      [-0.15, 0.3, 0.06],
      [0.08, 0.47, 0.045],
      [-0.03, 0.62, 0.035],
    ])
      set.ball('#d8f7ff', [x, y, 0.31], [r, r, r])
  else {
    set.drum('#ff970f', [-0.33, 0.95, 0.06], [0.25, 0.07, 0.25], [PI / 2, 0, 0])
    set.drum('#ffd54e', [-0.33, 0.95, 0.075], [0.2, 0.07, 0.2], [PI / 2, 0, 0])
  }
  cup.add(liquid, new T.Mesh(set.build(), material), glass)
  return { cup, liquid }
}

export function makeBasket(material: T.Material) {
  const set = makeSet()
  for (let i = 0; i < 4; i++)
    set.drum(
      i % 2 ? '#d58b3f' : '#e9a659',
      [0, 0.13 + i * 0.17, 0],
      [0.68 + i * 0.035, 0.18, 0.5 + i * 0.025],
    )
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU
    set.drum('#b86f2c', [0.76 * sin(a), 0.38, 0.565 * cos(a)], [0.035, 0.66, 0.035])
  }
  set.ball('#fff6e4', [0, 0.76, 0], [0.8, 0.2, 0.6])
  for (const x of [-0.45, 0, 0.45]) set.ball('#ff876e', [x, 0.8, 0], [0.1, 0.185, 0.56])
  const handle = new T.TorusGeometry(0.68, 0.055, 8, 28, PI)
  set.put(handle, '#b86f2c', [0, 0.68, 0])
  handle.dispose()
  return new T.Mesh(set.build(), material)
}

// The way on, past the edge of the meadow.
export const trail: readonly Spot[] = [
  [3.95, 0.02, 1.35],
  [4.55, -0.1, 0.75],
  [5.35, -0.2, 0.15],
]
export type Props = Record<Thing, T.Object3D>
