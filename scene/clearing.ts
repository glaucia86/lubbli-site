import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type Setting = 'stage' | 'puddle'

// Both the browser and Quick Look use this small physical play set. The top of
// the grass is Y=0. The bridge runs along X, behind the baby's crossing.
export function makeClearing(mode: Setting) {
  const land = new T.Group()
  land.name = 'Clearing'
  const pond = mode === 'puddle'
  const rx = pond ? 4.5 : 3.54
  const rz = pond ? 3.0 : 1.86
  const sphere = new T.SphereGeometry(1, 16, 12)
  const colors = new Map<string, T.MeshPhongMaterial>()
  function mesh(geo: T.BufferGeometry, color: string, x: number, y: number, z: number) {
    if (!colors.has(color))
      colors.set(color, new T.MeshPhongMaterial({ color, shininess: 19, specular: 0x16171c }))
    const part = new T.Mesh(geo, colors.get(color)!)
    part.position.set(x, y, z)
    land.add(part)
    return part
  }
  function bulb(color: string, x: number, y: number, z: number, a: number, b: number, c: number) {
    const part = mesh(sphere, color, x, y, z)
    part.scale.set(a, b, c)
    return part
  }
  function slab(shape: T.Shape, color: string, y: number, h: number, b: number) {
    const g = new T.ExtrudeGeometry(shape, {
      depth: h,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 4,
      curveSegments: 18,
    })
    g.rotateX(-Math.PI / 2)
    return mesh(g, color, 0, y - h - b, 0)
  }
  const grass = new T.Shape()
  grass.absellipse(0, 0, rx, rz, 0, Math.PI * 2, false, 0)
  slab(grass, '#4c8953', -0.115, 0.074, 0.1)
  slab(grass, '#91cf62', 0, 0.06, 0.105)

  if (pond) {
    const waterIndex = land.children.length
    const water = new T.Shape()
    water.moveTo(-0.62, 2.02)
    water.bezierCurveTo(-2.22, 1.69, -1.26, 0.1, -1.17, -0.38)
    water.bezierCurveTo(-1.13, -0.89, -1.78, -1.39, -1.01, -2.02)
    water.bezierCurveTo(-0.43, -2.53, 0.85, -2.49, 1.27, -1.69)
    water.bezierCurveTo(1.56, -1.12, 0.89, -0.71, 1.13, -0.1)
    water.bezierCurveTo(1.61, 1.16, 1.33, 2.32, -0.62, 2.02)
    slab(water, '#e9ef90', 0.034, 0.025, 0.12)
    slab(water, '#9af7f0', 0.066, 0.024, 0.038)
    slab(water, '#41cde9', 0.08, 0.015, 0.016)
    const pool = slab(water, '#27ade1', 0.09, 0.01, 0.01)
    pool.scale.set(0.81, 1, 0.88)
    function arc(points: number[][], width: number, color: string) {
      const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)))
      mesh(new T.TubeGeometry(curve, 24, width, 7, false), color, 0, 0, 0)
    }
    for (const [x, z, len] of [
      [0.42, 1.67, 0.53],
      [-0.57, 0.32, 0.74],
      [0.25, 0.84, 0.46],
      [-0.46, 1.98, 0.27],
    ]) {
      arc(
        [
          [x - len / 2, 0.104, z],
          [x, 0.104, z + 0.059],
          [x + len / 2, 0.104, z - 0.05],
        ],
        0.022,
        '#b9fdff',
      )
    }
    // Gently arched planks and a low rail on the far side keep the feet visible.
    const plank = new RoundedBoxGeometry(0.361, 0.21, 1.48, 2, 0.057)
    for (const object of land.children.slice(waterIndex)) {
      object.position.x = 0.89 * object.position.x - 1.14
      object.scale.x *= 0.89
    }
    for (let i = -7; i <= 9; i++) {
      const x = i * 0.373
      const part = mesh(plank, i % 2 ? '#ffb547' : '#ffcc68', x, 0.23 - 0.013 * x * x, -1.21)
      part.rotation.z = -0.026 * x
    }
    const post = new T.CylinderGeometry(0.105, 0.131, 0.87, 16)
    for (const side of [-1, 1]) {
      for (const z of [-1.85, -0.57]) {
        mesh(post, '#af6137', side * 3.04 + 0.33, 0.465, z)
        bulb('#ffdb82', side * 3.04 + 0.33, 0.91, z, 0.165, 0.14, 0.165)
      }
    }
    arc(
      [
        [-2.71, 0.75, -1.86],
        [0, 1.03, -1.86],
        [3.37, 0.75, -1.86],
      ],
      0.069,
      '#d87936',
    )
    bulb('#59af69', -1.71, 0.115, 1.36, 0.34, 0.041, 0.24)
    bulb('#8dd353', -1.37, 0.114, 1.62, 0.2, 0.032, 0.15)
    for (const x of [-1, 0, 1]) {
      bulb(
        x === 0 ? '#ff98be' : '#ee608c',
        -1.69 + x * 0.074,
        0.193,
        1.35,
        0.065,
        0.121,
        0.067,
      ).rotation.z = -0.65 * x
    }
  }
  for (const side of [-1, 1]) {
    const x = side * (rx - 0.99),
      z = -rz * 0.37
    bulb('#4cb075', x, 0.16, z, 0.64, 0.69, 0.53)
    if (!pond) bulb('#63c969', x - side * 0.52, 0.207, z - 0.24, 0.51, 0.54, 0.49)
    bulb('#87d255', x + side * 0.38, 0.17, z + 0.29, 0.49, 0.38, 0.38)
    for (let i = 0; i < 3; i++) {
      const a = 0.45 + i * 0.27
      const px = side * rx * Math.cos(a) * 0.88,
        pz = rz * Math.sin(a) * 0.87
      bulb(i % 2 ? '#ffd88d' : '#fff4d1', px, 0.05, pz, 0.17, 0.096, 0.119)
    }
    const buds = [[x + 0.32 * side, z + 0.6, 0.145]]
    if (!pond || side > 0) buds.push([side * rx * 0.84, rz * 0.38, 0.099])
    for (const [fx, fz, size] of buds) {
      const fy = size * 2.23
      bulb('#41994b', fx, fy * 0.43, fz, 0.026, fy * 0.55, 0.026)
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4
        bulb(
          side === 1 ? '#fffdf2' : '#ff8b93',
          fx + size * Math.sin(a),
          fy + size * Math.cos(a),
          fz,
          size * 0.67,
          size * 0.85,
          size * 0.49,
        ).rotation.z = -a
      }
      bulb('#ffbf19', fx, fy, fz + size * 0.42, size * 0.65, size * 0.65, size * 0.49)
    }
  }
  if (pond) {
    // A little cluster of toadstools marks the landing bank.
    for (const [x, z, s] of [
      [2.64, 1.08, 0.244],
      [2.23, 1.29, 0.147],
    ]) {
      bulb('#fff2ce', x, s * 0.83, z, s * 0.54, s * 0.84, s * 0.54)
      bulb('#fa644b', x, s * 1.55, z, s, s * 0.74, s)
      for (const a of [0, 1.77, 3.54, 5.31]) {
        bulb(
          '#fff1d8',
          x + s * 0.64 * Math.sin(a),
          s * 2.08,
          z + s * 0.64 * Math.cos(a),
          s * 0.17,
          s * 0.12,
          s * 0.17,
        )
      }
    }
  }
  return land
}
