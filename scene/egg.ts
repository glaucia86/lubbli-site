import * as T from 'three'
import { group } from './teacher'

const { sin, cos, PI } = Math
const TAU = PI * 2
const egg = { radius: 1.1, low: 1.08, high: 1.52, middle: 1.08 }
const rim = 1.36
const lid = 0.8
const shards = 7

export function eggSkin() {
  const paint = document.createElement('canvas')
  paint.width = 1024
  paint.height = 512
  const pen = paint.getContext('2d')
  if (!pen) throw new Error('Canvas 2D unavailable')
  pen.fillStyle = '#fff1d2'
  pen.fillRect(0, 0, 1024, 512)
  pen.fillStyle = '#3fc4b0'
  for (const [u, v, w, h, turn] of [
    [0.545, 0.3, 0.055, 0.1, 0.35],
    [0.425, 0.2, 0.034, 0.055, -0.4],
    [0.4, 0.45, 0.047, 0.1, -0.12],
    [0.565, 0.62, 0.066, 0.115, 0.5],
    [0.42, 0.74, 0.04, 0.085, -0.3],
    [0.68, 0.48, 0.035, 0.085, 0.1],
    [0.8, 0.33, 0.05, 0.1, -0.3],
    [0.28, 0.32, 0.045, 0.1, 0.3],
    [0.26, 0.62, 0.05, 0.1, 0.1],
    [0.14, 0.46, 0.05, 0.11, -0.4],
    [0.93, 0.55, 0.05, 0.12, 0.3],
    [0.78, 0.7, 0.045, 0.09, 0.4],
  ]) {
    pen.beginPath()
    pen.ellipse(u * 1024, v * 512, w * 1024, h * 512, turn, 0, TAU)
    pen.fill()
  }
  const skin = new T.CanvasTexture(paint)
  skin.colorSpace = T.SRGBColorSpace
  return skin
}

// The whole egg, and the same egg already broken into a bowl, a lid and loose pieces.
export function makeEgg(shellGroup: T.Object3D, outer: T.Material, inner: T.Material) {
  // One contour for every piece. Neighbors share their broken edges, so the egg looks whole
  // until they move apart.
  const zig = (a: number) => (2 / PI) * Math.asin(sin(a))
  const tooth = (u: number) => 0.085 * zig(u * TAU * 13) + 0.03 * sin(u * TAU * 4)
  const cut = (theta: number, i: number) => i / shards + 0.02 * zig(theta * 13 + i * 2.1)
  function piece(
    u0: (v: number) => number,
    u1: (v: number) => number,
    top: (u: number) => number,
    end: (u: number) => number,
    cols: number,
  ) {
    const rows = 22
    const points: number[] = []
    const normals: number[] = []
    const uvs: number[] = []
    const faces: number[] = []
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const s = i / cols
        const v = j / rows
        const guess = top(s) + (end(s) - top(s)) * v
        const u = u0(guess) + (u1(guess) - u0(guess)) * s
        const theta = top(u) + (end(u) - top(u)) * v
        const a = (u - 0.5) * TAU
        const height = cos(theta) > 0 ? egg.high : egg.low
        points.push(
          egg.radius * sin(theta) * sin(a),
          egg.middle + height * cos(theta),
          egg.radius * sin(theta) * cos(a),
        )
        const n = new T.Vector3(
          (sin(theta) * sin(a)) / egg.radius,
          cos(theta) / height,
          (sin(theta) * cos(a)) / egg.radius,
        ).normalize()
        normals.push(n.x, n.y, n.z)
        uvs.push(u, 1 - theta / PI)
        if (i < cols && j < rows) {
          const p = i + j * (cols + 1)
          const q = p + cols + 1
          faces.push(p, q, p + 1, p + 1, q, q + 1)
        }
      }
    }
    const shape = new T.BufferGeometry()
    shape.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    shape.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    shape.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    shape.setIndex(faces)
    // Turn around the middle of the piece instead of the middle of the egg.
    shape.computeBoundingBox()
    const middle = shape.boundingBox!.getCenter(new T.Vector3())
    shape.translate(-middle.x, -middle.y, -middle.z)
    const part = group(shellGroup, middle.x, middle.y, middle.z)
    part.add(new T.Mesh(shape, outer), new T.Mesh(shape, inner))
    return { part, home: middle }
  }
  const rimAt = (u: number) => rim + tooth(u)
  const lidAt = (u: number) => lid + 0.06 * zig(u * TAU * 9)
  const bowl = piece(
    () => 0,
    () => 1,
    rimAt,
    () => PI,
    156,
  )
  const cap = piece(
    () => 0,
    () => 1,
    () => 0.0001,
    lidAt,
    90,
  )
  const loose = Array.from({ length: shards }, (_, i) =>
    piece(
      (v) => cut(v, i),
      (v) => cut(v, i + 1),
      lidAt,
      rimAt,
      26,
    ),
  )

  const whole = piece(
    () => 0,
    () => 1,
    () => 0.0001,
    () => PI,
    96,
  )
  return { whole, bowl, cap, loose }
}
