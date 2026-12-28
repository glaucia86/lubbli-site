import * as T from 'three'
import { hatchPose, hump, ramp, type HatchStage } from './hatch-pose'
import { animate, badge, clamp, group, makeTeacher } from './teacher'
import { makeDino } from './dino'
import { disposeScene } from './dispose'

const { sin, cos, PI, max, min } = Math
const TAU = PI * 2

const egg = { radius: 1.1, low: 1.08, high: 1.52, middle: 1.08 }
const rim = 1.36
const lid = 0.8
const shards = 7

export function makeHatching(canvas: HTMLCanvasElement) {
  const paint = document.createElement('canvas')
  paint.width = 1024
  paint.height = 512
  const pen = paint.getContext('2d')
  const spot = document.createElement('canvas')
  spot.width = spot.height = 128
  const brush = spot.getContext('2d')
  if (!pen || !brush) throw new Error('Canvas 2D unavailable')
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
  const shade = brush.createRadialGradient(64, 64, 1, 64, 64, 64)
  shade.addColorStop(0, '#fff')
  shade.addColorStop(0.35, '#ffffffb0')
  shade.addColorStop(1, '#ffffff00')
  brush.fillStyle = shade
  brush.fillRect(0, 0, 128, 128)

  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(27, 1, 0.1, 60)
  const world = group(scene)
  const key = new T.DirectionalLight(0xfff3df, 1.9)
  key.position.set(-3.5, 6.5, 5.5)
  const back = new T.DirectionalLight(0xffe7ba, 2.3)
  back.position.set(2.4, 4, -4)
  scene.add(key, back, new T.HemisphereLight(0xfffcf7, 0xd8efb4, 1.6))

  const skin = new T.CanvasTexture(paint)
  skin.colorSpace = T.SRGBColorSpace
  const soft = new T.CanvasTexture(spot)
  const outer = new T.MeshPhongMaterial({ map: skin, specular: 0x24221e, shininess: 26 })
  const inner = new T.MeshPhongMaterial({ color: 0xe9cf9f, side: T.BackSide, shininess: 4 })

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
  const nestGroup = group(world, 0.46, 0, 0.45)
  nestGroup.scale.setScalar(0.98)
  const shellGroup = group(nestGroup)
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

  const glow = new T.Mesh(
    new T.SphereGeometry(0.86, 24, 16),
    new T.MeshBasicMaterial({ color: 0xfff3a6, transparent: true, depthWrite: false }),
  )
  glow.position.y = 1.35
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color: 0xffe267,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  halo.position.set(0, 1.5, 0.2)
  shellGroup.add(glow, halo)

  function ground(x: number, z: number, w: number, d: number, opacity: number) {
    const plane = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map: soft,
        color: 0x24401a,
        transparent: true,
        depthWrite: false,
        opacity,
      }),
    )
    plane.rotation.x = -PI / 2
    plane.position.set(x, 0.004, z)
    world.add(plane)
  }
  ground(0.42, 0.55, 3.5, 2.6, 0.55)
  ground(-0.95, -0.7, 2.3, 1.8, 0.5)

  // Straw, leaves and flowers hold the egg like the illustration did.
  const grain = new T.SphereGeometry(1, 12, 8)
  function ring(
    count: number,
    color: number,
    radius: number,
    size: number[],
    lean: number,
    offset: number,
  ) {
    const many = new T.InstancedMesh(
      grain,
      new T.MeshPhongMaterial({ shininess: 12, specular: 0x1c1a12 }),
      count,
    )
    const holder = new T.Object3D()
    holder.rotation.order = 'YXZ'
    for (let i = 0; i < count; i++) {
      const a = ((i + offset) / count) * TAU
      const wobble = 0.5 + 0.5 * sin(i * 12.9)
      holder.position.set(sin(a) * radius, size[1] * (0.9 + 0.5 * wobble), cos(a) * radius * 0.92)
      holder.rotation.set(lean + 0.2 * wobble, a, 0.35 * sin(i * 7.7))
      holder.scale.set(size[0], size[1], size[2] * (0.85 + 0.3 * wobble))
      holder.updateMatrix()
      many.setMatrixAt(i, holder.matrix)
      many.setColorAt(i, new T.Color(color).offsetHSL(0, 0, 0.05 * (wobble - 0.5)))
    }
    nestGroup.add(many)
  }
  ring(20, 0xf0b647, 1.02, [0.2, 0.15, 0.46], -0.5, 0)
  ring(17, 0xffcf69, 1.22, [0.21, 0.13, 0.42], -0.24, 0.5)
  ring(9, 0x4fae4b, 1.32, [0.2, 0.07, 0.42], -0.3, 0.25)
  for (const [x, z, size] of [
    [-1.24, 0.98, 0.13],
    [1.26, 0.88, 0.12],
  ]) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 5) * TAU
      const bud = new T.Mesh(grain, new T.MeshPhongMaterial({ color: i === 5 ? 0xffbf19 : 0xfffaf0 }))
      bud.position.set(
        x + (i === 5 ? 0 : sin(a) * size),
        0.3 + (i === 5 ? 0 : cos(a) * size),
        z + (i === 5 ? 0.05 : 0),
      )
      bud.scale.setScalar(size * (i === 5 ? 0.62 : 0.72))
      nestGroup.add(bud)
    }
  }

  const robot = makeTeacher()
  robot.root.position.set(-0.78, 0, -1.15)
  robot.root.rotation.y = 0.3
  robot.root.scale.setScalar(0.8)
  world.add(robot.root)
  const baby = makeDino(true)
  nestGroup.add(baby.root)

  const spark = badge()
  const stars = Array.from({ length: 12 }, (_, i) => {
    const star = new T.Mesh(
      spark,
      new T.MeshBasicMaterial({
        color: i % 3 ? 0xffd13b : 0xfff6c4,
        transparent: true,
        depthWrite: false,
      }),
    )
    nestGroup.add(star)
    return star
  })

  function render(stage: HatchStage, ms: number, clock: number) {
    const p = hatchPose(stage, ms)
    const t = clock / 1000
    shellGroup.rotation.z = p.tilt
    shellGroup.scale.set(1 + 0.06 * p.squash, 1 - 0.09 * p.squash, 1 + 0.06 * p.squash)
    const gone = p.burst
    whole.part.visible = p.crack === 0
    bowl.part.visible = cap.part.visible = p.crack > 0
    loose.forEach(({ part, home }, i) => {
      const out = new T.Vector3(home.x, 0, home.z).normalize()
      const far = 0.13 * p.crack * (1 - 0.8 * p.peek) + 2.5 * gone
      const rise = 0.02 * p.crack + 0.66 * p.peek + (2.6 + 0.5 * sin(i * 5)) * gone - 4.9 * gone * gone
      part.position.set(home.x + out.x * far, home.y + rise, home.z + out.z * far * 0.8)
      part.rotation.set(
        gone * (5 + i),
        gone * 3 * (i % 2 ? 1 : -1),
        0.03 * p.crack * (i % 2 ? 1 : -1) + gone * 4,
      )
      part.scale.setScalar(max(0.0001, 1 - ramp(gone, 0.62, 1)))
      part.visible = p.crack > 0 && gone < 1
    })
    const scale = 0.74 + 0.16 * p.born + 0.6 * p.leap
    baby.root.position.set(-0.45 * p.leap, 0.1 + 0.14 * p.peek + 0.72 * p.leap, 2.9 * p.leap)
    baby.root.scale.setScalar(scale)
    baby.root.rotation.y = -0.1 * p.born + 0.18 * p.leap
    baby.root.visible = stage > 1 || p.crack > 0.5
    baby.animate({
      t,
      look: 0.05 * sin(t * 1.5) - 0.18 * p.wave,
      tilt: 0.05 * sin(t * 2.1) + 0.05 * p.wave,
      hop: p.leap,
      blink: p.blink,
      joy: 0.3 + 0.7 * p.born,
      wave: p.wave,
      crouch: 0.4 * p.squash,
    })
    // The lid flies up, then comes down on the baby's head as a hat.
    const headTop = baby.root.position.y + scale * 2.78
    const flight = p.hat
    const lifted = cap.home.y + 0.02 * p.crack + 0.66 * p.peek
    const arc = sin(PI * flight)
    cap.part.position.set(
      baby.root.position.x * flight,
      lifted + (headTop - lifted) * flight + 1.5 * arc,
      (baby.root.position.z - 0.04) * flight,
    )
    cap.part.rotation.set(-0.1 * flight + arc * 0.8, 0, 0.05 * flight - arc * 0.9)
    cap.part.scale.setScalar(1 + 0.02 * flight + 0.5 * p.leap * flight)
    glow.material.opacity = 0.95 * p.glow * (stage === 2 ? 0.25 : 1)
    glow.visible = p.glow > 0.01 && stage < 3
    halo.material.opacity = 0.75 * p.glow
    halo.scale.setScalar(2.4 + 3.4 * hump(gone, 0, 0.7))
    stars.forEach((star, i) => {
      const a = i * 2.4
      const k = clamp((gone - 0.03 * (i % 4)) / 0.8)
      star.visible = k > 0 && k < 1
      star.position.set(cos(a) * (0.5 + 2 * k), 1.7 + sin(a) * 1.5 * k + 0.7 * k, 0.9 + 0.5 * sin(i))
      star.scale.setScalar(1.15 * sin(PI * k))
      star.rotation.z = a + 4 * k
    })
    const cheer = p.surprise
    animate(robot, { pose: 'wait', start: 0, talking: false, reduced: false }, clock)
    robot.head.rotation.y += 0.3 - 0.1 * p.wave
    robot.head.rotation.z += 0.09 + 0.08 * cheer
    robot.head.position.y += 0.1 * cheer
    robot.face.gaze.value.set(0.13, -0.05 + 0.05 * p.leap)
    robot.face.joy.value = max(p.born, 0)
    robot.face.open.value = 1 - robot.face.joy.value
    for (const { s, arm, elbow } of robot.limbs) {
      arm.rotation.z += s * (0.5 * cheer + 0.35 * p.born)
      elbow.rotation.z += s * 0.35 * cheer
    }
    renderer.render(scene, camera)
  }

  // The canvas is larger than the phone. `phone` is the part of its height that shows the screen.
  function resize(width: number, height: number, phone: number) {
    if (!width || !height) return
    renderer.setPixelRatio(min(devicePixelRatio || 1, 2, 1200 / width))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const span = 8.7 / phone
    const distance = 17
    camera.fov = (2 * Math.atan(span / 2 / distance) * 180) / PI
    camera.position.set(0.05, 4.1, distance)
    camera.lookAt(0.05, 2.45, 0)
    camera.updateProjectionMatrix()
  }
  return {
    render,
    resize,
    ready: () => renderer.compileAsync(scene, camera),
    dispose: () => disposeScene(scene, renderer),
  }
}
export type Hatching = ReturnType<typeof makeHatching>
