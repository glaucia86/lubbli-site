import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Spot } from './island-map'

const { PI, sin, cos, max } = Math
const TAU = PI * 2

// One mesh for the whole play set. Colors live in the vertices, so the island is a single draw.
export function makeSet() {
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
export type PlaySet = ReturnType<typeof makeSet>

export function slab(shape: T.Shape, top: number, depth: number, bevel: number) {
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
export function tree(set: PlaySet, x: number, z: number, s: number, fruit = false) {
  set.ball('#6fb34f', [x, 0.01, z], [0.85 * s, 0.03, 0.6 * s])
  set.cone('#a9683c', [x, 0.5 * s, z], [0.2 * s, 1.1 * s, 0.2 * s])
  set.ball('#3fa765', [x - 0.38 * s, 1.35 * s, z], [0.62 * s, 0.56 * s, 0.58 * s])
  set.ball('#4bb86a', [x + 0.42 * s, 1.3 * s, z + 0.08], [0.6 * s, 0.53 * s, 0.56 * s])
  set.ball('#6bcc68', [x, 1.75 * s, z + 0.04], [0.68 * s, 0.6 * s, 0.62 * s])
  if (!fruit) return
  const r = 0.155 * s
  for (const [fx, fy, fz] of apples) set.ball('#ff4d4f', [x + fx * s, fy * s, z + fz * s], [r, r, r])
}

export function palm(set: PlaySet, x: number, z: number, s: number, lean: number) {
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

export function flower(set: PlaySet, x: number, z: number, color: string) {
  set.drum('#41994b', [x, 0.14, z], [0.03, 0.28, 0.03])
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU
    set.ball(color, [x + 0.13 * sin(a), 0.33 + 0.1 * cos(a), z], [0.095, 0.095, 0.06])
  }
  set.ball('#ffbf19', [x, 0.33, z + 0.05], [0.075, 0.075, 0.05])
}
