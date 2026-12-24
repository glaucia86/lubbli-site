// Run via export-usdz.py. Keep the AR asset independent from the Next.js build.
import { writeFile } from 'node:fs/promises'
import * as T from 'three'
import { USDZExporter } from 'three/addons/exporters/USDZExporter.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { animate, makeTeacher } from '../scene/teacher.ts'

const robot = makeTeacher()
const { root, head, limbs, face } = robot
root.name = 'Lubbli'
root.rotation.y = 0.33
animate(robot, { pose: 'hello', start: 0, talking: false, reduced: false }, 650)
head.rotation.x = -0.19

// Quick Look uses USD Preview Surface. Reuse the enamel colors and model the
// visor's WebGL-only lights as raised, emissive shapes on the front glass.
const visor = head.children.find((child) => child.material === face.material)
const materials = new Map()
const shapes = new Map()
root.traverse((mesh) => {
  if (!mesh.isMesh) return
  const { geometry, material } = mesh
  if (!shapes.has(geometry)) {
    geometry.deleteAttribute('uv')
    shapes.set(geometry, mergeVertices(geometry))
  }
  mesh.geometry = shapes.get(geometry)
  if (!materials.has(material)) {
    materials.set(
      material,
      new T.MeshStandardMaterial({
        color: mesh === visor ? '#10162b' : material.color,
        roughness: mesh === visor ? 0.22 : 0.39,
        emissive: material.isMeshBasicMaterial ? material.color : 0,
        emissiveIntensity: 0.5,
      }),
    )
  }
  mesh.material = materials.get(material)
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

const bounds = new T.Box3().setFromObject(root, true)
const scale = 0.2 / (bounds.max.y - bounds.min.y)
root.scale.setScalar(scale)
root.position.y = -bounds.min.y * scale
root.updateMatrixWorld(true)

// A short loop with two waves, a nod and a blink. The feet stay on the plane.
function gesture(node, axis, degrees) {
  const keys = degrees.flatMap((angle) =>
    node.quaternion
      .clone()
      .multiply(new T.Quaternion().setFromAxisAngle(axis, T.MathUtils.degToRad(angle)))
      .toArray(),
  )
  return new T.QuaternionKeyframeTrack(
    node.uuid + '.quaternion',
    [0, 0.3, 0.6, 0.9, 1.2, 1.5, 2, 2.5, 3],
    keys,
  )
}
const wave = new T.AnimationClip('Hello', 3, [
  gesture(limbs[0].hand, new T.Vector3(0, 0, 1), [0, 16, -11, 16, -11, 0, 0, 0, 0]),
  gesture(head, new T.Vector3(1, 0, 0), [0, 1, 0, -2, -3, -3, 6, 1, 0]),
  ...eyes.map(
    (eye) =>
      new T.VectorKeyframeTrack(
        eye.uuid + '.scale',
        [0, 1.93, 2.02, 2.11, 3],
        [1, 1, 0.1, 1, 1].flatMap((height) => [1, height, eye.scale.z]),
      ),
  ),
])

const data = await new USDZExporter().parseAsync(root, {
  quickLookCompatible: true,
  animations: [wave],
})
await writeFile(process.argv[2], data)
