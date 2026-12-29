// Runs in a browser page opened by story-assets.mjs, where canvas and WebGL exist.
import * as T from 'three'
import { USDZExporter } from 'three/addons/exporters/USDZExporter.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { createStoryView, makeStory } from '/scene/story'
import { under } from '/scene/story-props'
import { beginning } from '/scene/story-steps'

const nest = { ...beginning, taps: 3 }
const both = ['leaf', 'flower']

// A taller frame than the camera's, at the same scale, so the 3D can take over in place.
export function stills(canvas) {
  const look = T.Object3D.prototype.lookAt
  let high = 6
  T.Object3D.prototype.lookAt = function (...at) {
    look.apply(this, at)
    if (!this.isPerspectiveCamera) return
    this.zoom = high / 8.4
    this.updateProjectionMatrix()
  }
  const view = createStoryView(canvas)
  view.resize()
  const pictures = {
    'egg-0': [beginning, 5.6, 0],
    'egg-1': [{ ...beginning, taps: 1 }, 5.6, 900],
    'egg-2': [{ ...beginning, taps: 2 }, 5.6, 1100],
    born: [{ ...nest, beat: 'name' }, 6, 2900],
    nest: [{ ...nest, beat: 'nest' }, 6, 6000],
    'nest-leaf': [{ ...nest, beat: 'nest', laid: ['leaf'] }, 6, 6000],
    'nest-flower': [{ ...nest, beat: 'nest', laid: ['flower'] }, 6, 6000],
    ready: [{ ...nest, beat: 'order', laid: both }, 6, 6000],
    table: [{ ...nest, beat: 'order', laid: both }, 6, 6000],
    basket: [{ ...nest, beat: 'basket', laid: both, choice: 'water' }, 6.5, 6000],
  }
  return Object.entries(pictures).map(([name, [turn, frame, ms]]) => {
    high = frame
    view.setting(name === 'table' ? 'table' : 'sea')
    view.render(turn, ms, 0, 0, true)
    return [name, canvas.toDataURL('image/webp', 0.82).split(',')[1]]
  })
}

// Quick Look ignores vertex colors. Give each painted color its own mesh and material.
function byColor(mesh, material) {
  const { index, attributes } = mesh.geometry
  const { position, normal, color } = attributes
  const groups = new Map()
  for (let i = 0; i < index.count; i += 3) {
    const v = index.getX(i)
    const key = [color.getX(v), color.getY(v), color.getZ(v)].join()
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(v, index.getX(i + 1), index.getX(i + 2))
  }
  return [...groups].map(([key, corners]) => {
    const part = new T.BufferGeometry()
    for (const [name, from] of [
      ['position', position],
      ['normal', normal],
    ]) {
      const values = corners.flatMap((v) => [from.getX(v), from.getY(v), from.getZ(v)])
      part.setAttribute(name, new T.Float32BufferAttribute(values, 3))
    }
    return new T.Mesh(mergeVertices(part), material(key.split(',').map(Number)))
  })
}

// Quick Look draws one side of each face. The shell's lining turns inward, a little behind the
// painted side, so it never covers the spots.
function insideOut(shape) {
  const { index, attributes } = shape
  const { position, normal } = attributes
  for (let i = 0; i < index.count; i += 3) {
    const b = index.getX(i + 1)
    index.setX(i + 1, index.getX(i + 2))
    index.setX(i + 2, b)
  }
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [normal.getX(i), normal.getY(i), normal.getZ(i)]
    position.setXYZ(
      i,
      position.getX(i) - 0.02 * x,
      position.getY(i) - 0.02 * y,
      position.getZ(i) - 0.02 * z,
    )
    normal.setXYZ(i, -x, -y, -z)
  }
  return shape
}

export async function animation() {
  const root = new T.Group()
  root.name = 'FirstNest'
  const { root: island, robot, pose } = makeStory(root)
  island.position.y = under
  root.scale.setScalar(0.04)
  const visor = robot.head.children.find((child) => child.material === robot.face.material)

  const paints = new Map()
  const paint = (rgb) => {
    const key = rgb.join()
    if (!paints.has(key))
      paints.set(key, new T.MeshStandardMaterial({ color: new T.Color(...rgb), roughness: 0.42 }))
    return paints.get(key)
  }
  const shapes = new Map()
  const meshes = []
  root.traverse((node) => (node.isMesh || node.isSprite ? meshes.push(node) : undefined))
  for (const mesh of meshes) {
    const { material, geometry } = mesh
    // Glows, sparks and soft shadows need blending that Quick Look doesn't have.
    if (mesh.isSprite || (material.transparent && material.isMeshBasicMaterial)) {
      mesh.removeFromParent()
      continue
    }
    if (geometry.attributes.color && material.vertexColors && geometry.index) {
      const flat = new Set(
        Array.from({ length: geometry.attributes.color.count }, (_, i) =>
          [0, 1, 2].map((c) => geometry.attributes.color.array[i * 3 + c]).join(),
        ),
      )
      if (flat.size < 40) {
        const holder = new T.Group()
        holder.name = mesh.name
        for (const property of ['position', 'quaternion', 'scale']) holder[property].copy(mesh[property])
        holder.add(...byColor(mesh, paint))
        mesh.userData.stand = holder
        mesh.parent.add(holder)
        mesh.geometry = new T.BufferGeometry()
        continue
      }
    }
    const lining = material.side === T.BackSide
    const key = geometry.uuid + lining
    if (!shapes.has(key)) {
      const shape = geometry.clone()
      shape.deleteAttribute('color')
      if (!material.map) shape.deleteAttribute('uv')
      shapes.set(key, lining ? insideOut(shape) : mergeVertices(shape))
    }
    mesh.geometry = shapes.get(key)
    const color = material.color?.clone() ?? new T.Color(1, 1, 1)
    if (material.vertexColors) {
      const tint = geometry.attributes.color
      const at = (c) =>
        Array.from({ length: tint.count }, (_, i) => tint.array[i * 3 + c]).sort((a, b) => a - b)
      color.multiply(new T.Color(...[0, 1, 2].map((c) => at(c)[Math.floor(tint.count * 0.94)])))
    }
    mesh.material = new T.MeshStandardMaterial({
      color: mesh === visor ? '#10162b' : color,
      map: material.map ?? null,
      roughness: mesh === visor ? 0.22 : 0.4,
      opacity: material.transparent ? 0.35 : 1,
      transparent: material.transparent,
    })
  }
  return bake({ root, visor, face: robot.face, pose, meshes })
}

// The visor draws its light in a shader. Raised, glowing shapes stand in for it.
function light(visor) {
  const glow = (color, emissive) => new T.MeshStandardMaterial({ color, emissive })
  const cyan = glow('#88faff', '#71ecff')
  const pink = glow('#ff7d80', '#e9444b')
  const add = (geometry, material, x, y, turn = 0) => {
    const led = new T.Mesh(geometry, material)
    led.position.set(x, y, 0.401)
    led.rotation.z = turn
    led.scale.z = 0.12
    visor.add(led)
    return led
  }
  const eye = new T.CapsuleGeometry(0.119, 0.3, 6, 16)
  const cheek = new T.CapsuleGeometry(0.032, 0.142, 4, 10)
  add(new T.TorusGeometry(0.15, 0.032, 8, 24, Math.PI), cyan, 0, -0.213, Math.PI)
  return [-1, 1].map((side) => {
    add(cheek, pink, side * 0.772, -0.219, Math.PI / 2)
    return add(eye, cyan, side * 0.485, 0.075)
  })
}

// The whole story in one take: seconds for each turn, with nothing left to choose.
const take = [
  [beginning, 1.6],
  [{ ...beginning, taps: 1 }, 0.9],
  [{ ...beginning, taps: 2 }, 1.1],
  [{ ...nest, beat: 'born' }, 2.9],
  [{ ...nest, beat: 'nest' }, 1.3],
  [{ ...nest, beat: 'lay', laid: ['leaf'] }, 2.6],
  [{ ...nest, beat: 'nest', laid: ['leaf'] }, 0.9],
  [{ ...nest, beat: 'lay', laid: both }, 2.6],
  [{ ...nest, beat: 'order', laid: both }, 1.2],
  [{ ...nest, beat: 'drink', laid: both }, 3.3],
  [{ ...nest, beat: 'basket', laid: both, choice: 'water' }, 4.6],
]
const fps = 15

async function bake({ root, visor, face, pose, meshes }) {
  const eyes = light(visor)
  const nodes = []
  root.traverse((node) => nodes.push(node))
  const channels = nodes.flatMap((node) =>
    ['position', 'quaternion', 'scale'].map((property) => ({ node, property, values: [] })),
  )
  const hidden = new T.Vector3().setScalar(0.0001)
  const times = []
  let clock = 0
  for (const [turn, seconds] of take) {
    const frames = Math.round(seconds * fps)
    for (let i = 0; i < frames; i++) {
      pose(turn, (i / fps) * 1000, clock * 1000)
      for (const eye of eyes) eye.scale.y = Math.max(0.13, face.open.value + face.joy.value)
      // The painted copy follows the mesh that the story moves.
      for (const { userData, position, quaternion, scale, visible } of meshes) {
        if (!userData.stand) continue
        userData.stand.position.copy(position)
        userData.stand.quaternion.copy(quaternion)
        userData.stand.scale.copy(scale)
        userData.stand.visible = visible
      }
      for (const { node, property, values } of channels)
        values.push(...(property === 'scale' && !node.visible ? hidden : node[property]).toArray())
      times.push(clock)
      clock += 1 / fps
    }
  }
  for (const mesh of meshes) if (mesh.userData.stand) mesh.removeFromParent()
  const tracks = []
  for (const { node, property, values } of channels) {
    const size = property === 'quaternion' ? 4 : 3
    const first = values.slice(0, size)
    node.visible = true
    node[property].fromArray(first)
    if (!values.some((v, i) => Math.abs(v - first[i % size]) > 1e-4)) continue
    const Track = property === 'quaternion' ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack
    tracks.push(new Track(node.uuid + '.' + property, times, values))
  }
  root.updateMatrixWorld(true)
  const data = await new USDZExporter().parseAsync(root, {
    quickLookCompatible: true,
    animations: [new T.AnimationClip('FirstNest', clock, tracks)],
    animationFrameRate: fps,
  })
  let text = ''
  for (let i = 0; i < data.length; i += 32768)
    text += String.fromCharCode(...data.subarray(i, i + 32768))
  return btoa(text)
}
