import * as T from 'three'
import { disposeScene } from './dispose'
import { makeDino } from './dino'
import { eggSkin, makeEgg } from './egg'
import { hatchPose, hatchTime, hump, ramp } from './hatch-pose'
import type { Spot } from './island-map'
import {
  makeBasket,
  makeCup,
  makeItem,
  makeMeadow,
  makeTable,
  pads,
  paint,
  spots,
  trail,
  under,
} from './story-props'
import { options, wanted, type Drink, type Item, type Story, type Thing } from './story-steps'
import { badge, clamp, group, makeAnimator, makeTeacher, smooth, type Motion } from './teacher'

const { sin, cos, PI, max, min, exp } = Math
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const blend = (a: Spot, b: Spot, k: number): Spot => [
  mix(a[0], b[0], k),
  mix(a[1], b[1], k),
  mix(a[2], b[2], k),
]
// Arrives a little too big, then settles.
const pop = (s: number, from: number) => {
  const k = clamp((s - from) / 0.42)
  return k * (1 + 0.55 * sin(PI * k) * (1 - k))
}

function softDot() {
  const pad = document.createElement('canvas')
  pad.width = pad.height = 128
  const pen = pad.getContext('2d')
  if (!pen) throw new Error('Canvas 2D unavailable')
  const shade = pen.createRadialGradient(64, 64, 1, 64, 64, 64)
  shade.addColorStop(0, '#fff')
  shade.addColorStop(0.4, '#ffffff9c')
  shade.addColorStop(1, '#ffffff00')
  pen.fillStyle = shade
  pen.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(pad)
}

// Every pose comes from the turn and the time since it began. A pause, a still picture and the
// camera on the table can all ask for the same moment.
export function makeStory(parent: T.Object3D) {
  const root = group(parent)
  const colors = paint()
  root.add(makeMeadow())
  const soft = softDot()
  function shadow(width: number, depth: number, [x, , z]: Spot, opacity = 0.4) {
    const plane = new T.Mesh(
      new T.PlaneGeometry(width, depth),
      new T.MeshBasicMaterial({
        map: soft,
        color: 0x24401a,
        transparent: true,
        depthWrite: false,
        opacity,
      }),
    )
    plane.rotation.x = -PI / 2
    plane.position.set(x, 0.012, z)
    root.add(plane)
    return plane
  }
  shadow(2.4, 1.7, spots.robot)
  shadow(3.7, 3.1, spots.nest)
  const babyShade = shadow(2.5, 1.7, spots.baby, 0)

  const robot = makeTeacher()
  robot.root.position.set(...spots.robot)
  robot.root.rotation.y = 0.42
  robot.root.scale.setScalar(0.74)
  robot.root.name = 'Lubbli'
  root.add(robot.root)
  const moveRobot = makeAnimator(robot)
  const baby = makeDino(true)
  baby.root.name = 'Triceratops'
  root.add(baby.root)

  const shell = group(root, ...spots.nest)
  const egg = makeEgg(
    shell,
    new T.MeshPhongMaterial({ map: eggSkin(), specular: 0x24221e, shininess: 26 }),
    new T.MeshPhongMaterial({ color: 0xe9cf9f, side: T.BackSide, shininess: 4 }),
  )
  const halo = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color: 0xffe267,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  halo.position.set(0, 1.5, 0.3)
  shell.add(halo)

  const cups = { water: makeCup('water', colors), juice: makeCup('juice', colors) }
  const things: Record<Thing, T.Object3D> = {
    leaf: makeItem('leaf', colors),
    flower: makeItem('flower', colors),
    water: cups.water.cup,
    juice: cups.juice.cup,
  }
  const placed = { leaf: things.leaf.clone(), flower: things.flower.clone() }
  for (const [name, thing] of Object.entries(things)) {
    thing.name = name
    root.add(thing)
  }
  placed.leaf.name = 'bed'
  placed.flower.name = 'door'
  for (const drink of ['water', 'juice'] as const) cups[drink].liquid.name = drink + 'Drink'
  root.add(placed.leaf, placed.flower)
  const basket = makeBasket(colors)
  basket.name = 'basket'
  basket.position.set(...spots.basket)
  basket.rotation.y = -0.35
  root.add(basket)
  const stones = trail.map(([x, y, z]) => {
    const stone = new T.Mesh(
      new T.CylinderGeometry(0.36, 0.4, 0.14, 24),
      new T.MeshPhongMaterial({ color: 0xffcb3d, shininess: 14, specular: 0x222222 }),
    )
    stone.position.set(x, y, z)
    root.add(stone)
    return stone
  })
  const spark = badge()
  const stars = Array.from({ length: 10 }, (_, i) => {
    const star = new T.Mesh(
      spark,
      new T.MeshBasicMaterial({
        color: i % 3 ? 0xffd13b : 0xfff6c4,
        transparent: true,
        depthWrite: false,
      }),
    )
    root.add(star)
    return star
  })

  function burst([x, y, z]: Spot, k: number, size = 1) {
    stars.forEach((star, i) => {
      const a = i * 2.4
      star.visible = k > 0 && k < 1
      star.position.set(
        x + cos(a) * (0.3 + 1.3 * k) * size,
        y + (sin(a) * 0.9 * k + 0.8 * k) * size,
        z + 0.4,
      )
      star.scale.setScalar(max(0.001, 0.8 * sin(PI * k) * size))
      star.rotation.z = a + 3 * k
    })
  }

  const homes: Record<Item, { at: Spot; turn: Spot; size: number }> = {
    leaf: { at: [spots.nest[0], 0.38, spots.nest[2] + 1], turn: [-1.42, 0, 0], size: 1.55 },
    flower: { at: spots.door, turn: [0, 0.1, -0.08], size: 1 },
  }
  function put(thing: T.Object3D, at: Spot, turn: Spot, size: number) {
    thing.visible = size > 0.01
    thing.position.set(...at)
    thing.rotation.set(...turn)
    thing.scale.setScalar(max(0.001, size))
  }

  function poseShell(story: Story, s: number) {
    const { beat, taps, laid } = story
    const stage = beat === 'egg' ? taps : 3
    const hatching = beat === 'egg' || beat === 'born'
    const p = hatchPose(stage, hatching ? s * 1000 : hatchTime[3])
    // Once the nest needs a bed, the empty shell waits behind it as a keepsake.
    const away = hatching || beat === 'name' ? 0 : beat === 'nest' && !laid.length ? ramp(s, 0, 0.7) : 1
    const [x, , z] = blend(spots.nest, spots.shell, away)
    shell.position.set(x, 0.12 + 0.9 * sin(PI * away) - 0.1 * away, z)
    shell.scale.setScalar(mix(0.86, 0.5, away))
    shell.rotation.set(0, 0.7 * away, p.tilt)
    egg.whole.part.visible = p.crack === 0
    egg.bowl.part.visible = egg.cap.part.visible = p.crack > 0
    const gone = p.burst
    egg.loose.forEach(({ part, home }, i) => {
      const out = new T.Vector3(home.x, 0, home.z).normalize()
      const far = 0.13 * p.crack * (1 - 0.8 * p.peek) + 2.5 * gone
      const rise = 0.02 * p.crack + 0.66 * p.peek + (2.6 + 0.5 * sin(i * 5)) * gone - 4.9 * gone * gone
      part.position.set(home.x + out.x * far, home.y + rise, home.z + out.z * far * 0.8)
      part.rotation.set(gone * (5 + i), gone * 3 * (i % 2 ? 1 : -1), gone * 4)
      part.scale.setScalar(max(0.0001, 1 - ramp(gone, 0.62, 1)))
      part.visible = p.crack > 0 && gone < 1
    })
    // The lid pops off and lands beside the bowl.
    const { part: lid, home } = egg.cap
    const lifted = home.y + 0.02 * p.crack + 0.66 * p.peek
    lid.position.set(-1.75 * p.hat, mix(lifted, 0.34, p.hat) + 2 * sin(PI * p.hat), 0.95 * p.hat)
    lid.rotation.set(-0.35 * p.hat, 0, 0.5 * p.hat + 5.8 * sin((PI / 2) * p.hat) * (p.hat < 1 ? 1 : 0))
    halo.material.opacity = 0.75 * p.glow
    halo.scale.setScalar(2.4 + 3.2 * hump(gone, 0, 0.7))
    return p
  }

  function poseThings(story: Story, s: number) {
    const { beat, laid, missed, choice } = story
    const sides = options(story)
    const moving = beat === 'lay' ? laid.at(-1) : beat === 'drink' ? wanted(story) : choice
    const shown = !['egg', 'born', 'name'].includes(beat)
    const fresh =
      !missed && (beat === 'nest' || beat === 'choose' || (beat === 'order' && laid.length > 0))
    for (const thing of Object.values(things)) thing.visible = false
    if (shown)
      sides.forEach((name, i) => {
        const size = fresh ? pop(s, 0.1 + 0.12 * i) : 1
        const nod = name === missed ? 0.3 * hump(s, 0, 0.45) : 0
        put(things[name], [pads[i][0], pads[i][1] + nod, pads[i][2]], [0, 0, 0], size)
      })
    for (const drink of ['water', 'juice'] as const) cups[drink].liquid.scale.y = 1
    let celebrate = 0
    let party: Spot = spots.baby
    if (moving && shown) {
      const from = pads[sides.indexOf(moving)]
      if (beat === 'lay') {
        const { at, turn, size } = homes[moving as Item]
        const k = smooth(clamp(s / 0.85))
        const [x, y, z] = blend(from, at, k)
        put(things[moving], [x, y + 1.5 * sin(PI * k), z], blend([0, 0, 0], turn, k), mix(1, size, k))
        const other = sides.find((name) => name !== moving)!
        things[other].scale.setScalar(max(0.001, 1 - ramp(s, 1.7, 2.1)))
        celebrate = clamp((s - 0.8) / 0.9)
        party = [at[0], 0.7, at[2]]
      } else if (beat === 'drink') {
        const to = smooth(clamp(s / 0.7)) * (1 - smooth(clamp((s - 2.45) / 0.6)))
        const mouth: Spot = [spots.baby[0] - 0.06, 0.86, spots.baby[2] + 1.15]
        const [x, y, z] = blend(from, mouth, to)
        put(things[moving], [x, y + 0.5 * sin(PI * to), z], [-0.24 * to, 0, 0], 1)
        cups[moving as Drink].liquid.scale.y = 1 - 0.86 * ramp(s, 0.95, 2.2)
        celebrate = clamp((s - 2.2) / 0.9)
        party = [spots.baby[0], 1.9, spots.baby[2]]
      } else if (beat === 'serve') {
        const k = smooth(clamp(s / 0.7))
        const [x, y, z] = blend(from, [0, 0.62, 3.15], k)
        put(
          things[moving],
          [x, y + 0.5 * sin(PI * k), z],
          [0, 0.4 * sin(s * 1.2) * k, 0],
          mix(1, 1.3, k),
        )
        celebrate = clamp((s - 0.5) / 0.9)
        party = [0, 1, 3.1]
      } else if (beat === 'basket') cups[moving as Drink].liquid.scale.y = 0.14
    }
    burst(party, celebrate)
    for (const item of ['leaf', 'flower'] as const) {
      const { at, turn, size } = homes[item]
      const there = laid.includes(item) && !(beat === 'lay' && laid.at(-1) === item)
      put(placed[item], at, turn, there ? size : 0)
    }
    const end = beat === 'basket'
    basket.visible = end
    basket.scale.setScalar(max(0.001, end ? pop(s, 0.35) : 0))
    stones.forEach((stone, i) => {
      stone.visible = end
      stone.scale.setScalar(max(0.001, end ? pop(s, 1.1 + 0.22 * i) : 0))
    })
  }

  function poseBaby(story: Story, s: number, t: number, p: ReturnType<typeof hatchPose>) {
    const { beat, taps, missed, laid } = story
    const out = beat === 'egg' ? 0 : beat === 'born' ? ramp(s, 0.22, 1.25) : 1
    const [x, , z] = blend(spots.nest, spots.baby, out)
    const [a, b] = beat === 'lay' ? [0.9, 1.45] : beat === 'serve' ? [0.55, 1.1] : [0, 0]
    const cheer = hump(s, a, b) + (b ? 0.7 * hump(s, b + 0.05, b + 0.55) : 0)
    const inside = 0.2 + 0.16 * p.peek
    baby.root.visible = beat !== 'egg' || taps > 1 || p.crack > 0.5
    baby.root.position.set(x, inside * (1 - out) + 1.7 * p.leap + 0.75 * cheer, z)
    baby.root.scale.setScalar(mix(0.6, 0.94, out))
    baby.root.rotation.y = -0.2 * out
    const no = missed ? sin(s * 15) * exp(-s * 3.2) : 0
    const sip = beat === 'drink' ? hump(s, 0.7, 2.4) : 0
    const toNest = beat === 'lay' ? 0.5 * hump(s, 0.1, 1.2) : 0
    const toBasket = beat === 'basket' ? 0.55 * ramp(s, 0.5, 0.9) * (1 - ramp(s, 1.9, 2.3)) : 0
    baby.animate({
      t,
      look: 0.07 * sin(t * 1.3) + 0.5 * no - toNest + toBasket,
      tilt: 0.05 * sin(t * 2.1) + (beat === 'nest' || beat === 'order' ? 0.09 * sin(t * 1.1) : 0),
      hop: max(p.leap, cheer),
      crouch: 0.4 * p.squash,
      pitch: 0.1 * sip,
      blink: max(p.blink, max(0, cos(t * 1.93 + 1.2)) ** 245, 0.9 * hump(s, 1.2, 2.2) * (sip ? 1 : 0)),
      joy: 0.35 + 0.5 * p.born + 0.4 * cheer,
      wave: beat === 'born' || beat === 'name' ? p.wave : beat === 'basket' ? ramp(s, 2.3, 2.7) : 0,
    })
    babyShade.position.set(x, 0.013, z + 0.04)
    babyShade.material.opacity = 0.42 * out * (1 - 0.4 * max(p.leap, cheer))
    return laid
  }

  function poseRobot({ beat }: Story, s: number, clock: number, still: boolean) {
    const start = clock - s * 1000
    const motion: Motion = {
      pose:
        beat === 'born' || beat === 'lay' || beat === 'serve'
          ? 'cheer'
          : beat === 'choose' || beat === 'name'
            ? 'hello'
            : 'wait',
      start: beat === 'lay' ? start + 800 : start,
      duration: 1500,
      talking: beat === 'choose' && s < 1.4,
      reduced: still,
    }
    moveRobot(motion, clock, still)
    // Look at whatever the story is about.
    if (motion.pose === 'wait') robot.head.rotation.y += beat === 'egg' ? 0.2 : 0.34
  }

  return {
    root,
    robot,
    things,
    pose(story: Story, ms: number, clock: number, still = false) {
      const s = ms / 1000
      const p = poseShell(story, s)
      poseThings(story, s)
      poseBaby(story, s, still ? 0 : clock / 1000, p)
      poseRobot(story, s, clock, still)
    },
  }
}

type Frame = { at: Spot; width: number; height: number }
const frames: Record<'egg' | 'play' | 'end', Frame> = {
  egg: { at: [-0.45, 1.5, 0], width: 6.1, height: 5.6 },
  play: { at: [-0.32, 1.22, 0.5], width: 6.7, height: 6 },
  end: { at: [0.62, 1.05, 0], width: 8.6, height: 6.5 },
}

export function createStoryView(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene()
  const world = group(scene)
  const camera = new T.PerspectiveCamera(27, 1, 0.01, 100)
  const key = new T.DirectionalLight(0xfff4e0, 2)
  key.position.set(-4, 8, 6)
  const rim = new T.DirectionalLight(0xffe9c4, 1.7)
  rim.position.set(3, 4, -5)
  scene.add(new T.HemisphereLight(0xfffcf7, 0xdcefbb, 1.6), key, rim)
  const lift = group(world)
  const story = makeStory(lift)
  renderer.xr.enabled = true
  // The sea stays on the screen. A table doesn't need one.
  const sea = [
    { rx: 6.3, rz: 4.5, color: 0x8ff3f0, opacity: 0.6, y: -0.96 },
    { rx: 5.55, rz: 3.9, color: 0xffffff, opacity: 0.8, y: -0.94 },
  ].map(({ rx, rz, color, opacity, y }) => {
    const sheet = new T.Mesh(
      new T.CircleGeometry(1, 64),
      new T.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false }),
    )
    sheet.rotation.x = -PI / 2
    sheet.position.y = y
    scene.add(sheet)
    return { sheet, rx, rz }
  })
  const table = makeTable()
  const contact = new T.Mesh(
    new T.PlaneGeometry(13.4, 9.6),
    new T.MeshBasicMaterial({
      map: softDot(),
      color: 0x6b3c14,
      transparent: true,
      depthWrite: false,
      opacity: 0.8,
    }),
  )
  contact.rotation.x = -PI / 2
  contact.position.set(0.3, 0.012 - under, 0.3)
  table.add(contact)
  table.visible = false
  scene.add(table)
  const caster = new T.Raycaster()
  // WebXR rewrites the camera it draws with, so the room gets one of its own.
  const eye = new T.PerspectiveCamera(60, 1, 0.01, 60)
  let framed: number[] | undefined
  let updateXR: ((frame: XRFrame) => void) | undefined
  function touched() {
    // A quick finger can arrive before the next frame. Measure where things stand now.
    world.updateWorldMatrix(true, true)
    const shown = Object.values(story.things).filter((thing) => thing.visible)
    let node: T.Object3D | null = caster.intersectObjects(shown)[0]?.object ?? null
    while (node && !shown.includes(node)) node = node.parent
    return node?.name as Thing | undefined
  }
  function aim({ beat }: Story, step: number) {
    const { at, width, height } = frames[beat === 'basket' ? 'end' : beat === 'egg' ? 'egg' : 'play']
    const k = framed ? 1 - exp(-step / 380) : 1
    // On the table, the camera steps back to show what the island stands on.
    const wide = table.visible ? 1.24 : 1
    const low = table.visible ? 0.3 : 0
    framed = [at[0], at[1] - low, at[2], width * wide, height * wide].map((n, i) =>
      mix(framed?.[i] ?? n, n, k),
    )
    const [x, y, z, w, h] = framed
    const distance = max(h, w / camera.aspect) / (2 * Math.tan((camera.fov * PI) / 360))
    camera.position.set(x, y + distance * sin(0.4), z + distance * cos(0.4))
    camera.lookAt(x, y, z)
  }
  return {
    renderer,
    scene,
    world,
    render(turn: Story, ms: number, clock: number, step = 0, still = false) {
      if (still) framed = undefined
      story.pose(turn, ms, clock, still)
      if (!renderer.xr.isPresenting) aim(turn, step)
      sea.forEach(({ sheet, rx, rz }, i) => {
        const breath = 1 + (still ? 0 : 0.008 * sin(clock / 1000 + i))
        sheet.scale.set(rx * breath, rz * breath, 1)
      })
      renderer.render(scene, renderer.xr.isPresenting ? eye : camera)
    },
    // The same story stands in the sea, on an illustrated table or on the family's own.
    setting(place: 'sea' | 'table' | 'camera') {
      for (const { sheet } of sea) sheet.visible = place === 'sea'
      table.visible = place === 'table'
      lift.position.y = place === 'camera' ? under : 0
      world.visible = true
      world.position.set(0, 0, 0)
      world.rotation.y = 0
      world.scale.setScalar(1)
      framed = undefined
    },
    xrFrame(fn?: typeof updateXR) {
      updateXR = fn
    },
    loop(fn: (time: number, frame: XRFrame) => void) {
      renderer.setAnimationLoop((time: number, frame?: XRFrame) => {
        if (!frame) return
        updateXR?.(frame)
        fn(time, frame)
      })
    },
    halt() {
      renderer.setAnimationLoop(null)
    },
    resize(sharpness = 2) {
      if (renderer.xr.isPresenting) return
      const { clientWidth: width, clientHeight: height } = canvas
      if (!width || !height) return
      renderer.setPixelRatio(min(devicePixelRatio || 1, sharpness, 1680 / width))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    },
    // What sits under a tap, from -1 to 1 across and up the canvas.
    pick(x: number, y: number) {
      caster.setFromCamera(new T.Vector2(x, y), camera)
      return touched()
    },
    // A tap through the camera arrives as a ray in the room.
    pickRay(matrix: Float32Array) {
      const pose = new T.Matrix4().fromArray(matrix)
      caster.ray.origin.setFromMatrixPosition(pose)
      caster.ray.direction.set(0, 0, -1).transformDirection(pose)
      return touched()
    },
    ready: () => renderer.compileAsync(scene, camera),
    dispose: () => disposeScene(scene, renderer),
  }
}
export type StoryView = ReturnType<typeof createStoryView>
