// Run via export-usdz.py. Keep the AR asset independent from the Next.js build.
import { writeFile } from 'node:fs/promises'
import * as T from 'three'
import { USDZExporter } from 'three/addons/exporters/USDZExporter.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { makeAnimator, makeTeacher } from '../scene/teacher.ts'
import { makeDino } from '../scene/dino.ts'
import { makeCast } from '../scene/cast.ts'
import { makeClearing } from '../scene/clearing.ts'

const robot = makeTeacher()
const { head, face } = robot
const cast = makeCast('stage', robot, makeDino(true), makeAnimator(robot))
const root = new T.Group()
root.name = 'JumpAndDance'
root.add(cast.root, makeClearing('stage'))
root.scale.setScalar(0.046)
root.position.y = 0.389 * root.scale.y

// Quick Look uses USD Preview Surface. Reuse the enamel colors and model the
// visor's WebGL-only lights as raised, emissive shapes on the front glass.
const visor = head.children.find((child) => child.material === face.material)
const materials = new Map()
const shapes = new Map()
// Quick Look's Preview Surface may ignore vertex tints. Give each painted
// surface (frill, cheeks, horns...) its own base color without baked shadows.
function enamel(material, geometry) {
  const color = material.color.clone()
  if (!material.vertexColors) return color
  const tint = geometry.attributes.color
  const channels = ['getX', 'getY', 'getZ'].map((read) => {
    const sorted = Array.from({ length: tint.count }, (_, i) => tint[read](i)).sort((a, b) => a - b)
    return sorted[Math.floor(tint.count * 0.94)]
  })
  return color.multiply(new T.Color(...channels))
}
root.traverse((mesh) => {
  if (!mesh.isMesh) return
  const { geometry, material } = mesh
  if (!shapes.has(geometry)) {
    const shape = geometry.clone()
    shape.deleteAttribute('uv')
    shape.deleteAttribute('color')
    shapes.set(geometry, mergeVertices(shape))
  }
  mesh.geometry = shapes.get(geometry)
  const key = material.vertexColors ? material.uuid + geometry.uuid : material.uuid
  if (!materials.has(key)) {
    materials.set(
      key,
      new T.MeshStandardMaterial({
        color: mesh === visor ? '#10162b' : enamel(material, geometry),
        roughness: mesh === visor ? 0.22 : 0.39,
        emissive: material.isMeshBasicMaterial ? material.color : 0,
        emissiveIntensity: 0.5,
      }),
    )
  }
  mesh.material = materials.get(key)
})

const cyan = new T.MeshStandardMaterial({ color: '#88faff', emissive: '#71ecff' })
const pink = new T.MeshStandardMaterial({ color: '#ff7d80', emissive: '#e9444b' })
function light(name, geometry, material, x, y) {
  const led = new T.Mesh(geometry, material)
  led.name = name
  led.position.set(x, y, 0.401)
  led.scale.z = 0.12
  visor.add(led)
  return led
}
const eyes = [-1, 1].map((side) => {
  const cheek = light('Cheek', new T.CapsuleGeometry(0.032, 0.142), pink, side * 0.772, -0.219)
  cheek.rotation.z = Math.PI / 2
  return light('Eye', new T.CapsuleGeometry(0.119, 0.3, 8, 24), cyan, side * 0.485, 0.075)
})
const smile = light('Smile', new T.TorusGeometry(0.15, 0.032, 10, 32, Math.PI), cyan, 0, -0.213)
smile.rotation.z = Math.PI
for (const side of [-1, 1]) {
  light('SmileTip', new T.SphereGeometry(0.032, 12, 8), cyan, side * 0.15, -0.213)
}

// Bake the same joints used by WebXR as local transforms. Skip constant
// channels and close the loop by returning to the initial pose.
const sequence = [
  ['wait', 'both', 0.4],
  ['jump', 'teacher', 1.5],
  ['jump', 'dino', 1.3],
  ['dance', 'both', 2.1],
  ['wait', 'both', 0.45],
]
const fps = 24
const times = []
const channels = []
cast.root.traverse((node) => {
  for (const property of ['position', 'quaternion', 'scale']) {
    channels.push({ node, property, values: [], first: node[property].clone() })
  }
})
let start = 0
for (const [pose, actor, duration] of sequence) {
  const frames = Math.round(duration * fps)
  for (let i = 0; i < frames; i++) {
    const ms = ((start + i) * 1000) / fps
    cast.pose(
      {
        pose,
        actor,
        start: (start * 1000) / fps,
        duration: (frames * 1000) / fps,
        talking: false,
        reduced: false,
      },
      ms,
    )
    for (const eye of eyes) eye.scale.y = Math.max(0.13, face.open.value + face.joy.value)
    for (const channel of channels) {
      const value = channel.node[channel.property]
      if (!times.length) channel.first.copy(value)
      channel.values.push(...value.toArray())
    }
    times.push(ms / 1000)
  }
  start += frames
}
const duration = (start + 7) / fps
times.push(duration)
const tracks = []
for (const { node, property, values, first } of channels) {
  const initial = first.toArray()
  if (!values.some((v, i) => Math.abs(v - initial[i % initial.length]) > 1e-5)) continue
  values.push(...initial)
  const Track = property === 'quaternion' ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack
  tracks.push(new Track(node.uuid + '.' + property, times, values))
  node[property].copy(first)
}
root.updateMatrixWorld(true)
const animation = new T.AnimationClip('JumpAndDance', duration, tracks)
const data = await new USDZExporter().parseAsync(root, {
  quickLookCompatible: true,
  animations: [animation],
  animationFrameRate: fps,
})
await writeFile(process.argv[2], data)
