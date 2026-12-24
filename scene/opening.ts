import * as T from 'three'
import { animate, badge, clamp, group, makeTeacher, salute, smooth } from './teacher'
import { makeDino } from './dino'
import { disposeScene } from './dispose'

const { sin, cos, PI } = Math

// Camera, choreography and contact shadows for the opening encounter.
export function makeOpening(canvas: HTMLCanvasElement, onStar: () => void) {
  const paint = document.createElement('canvas')
  paint.width = paint.height = 128
  const ctx = paint.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D unavailable')
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(29, 1, 0.2, 60)
  const world = group(scene)
  const robot = makeTeacher(),
    baby = makeDino()
  const hero = group(world, -1.48, 0, 0.1)
  robot.root.scale.x = -1
  hero.add(robot.root)
  world.add(baby.root)
  const warm = new T.DirectionalLight(0xfff1db, 1.62)
  warm.position.set(-4, 7, 4.2)
  const edge = new T.DirectionalLight(0xffe2b5, 2.35)
  edge.position.set(-3.1, 4, -3.2)
  const fill = new T.DirectionalLight(0xe4f1ff, 0.58)
  fill.position.set(5, 1, 4)
  scene.add(warm, edge, fill, new T.HemisphereLight(0xfffcf7, 0xffdfc2, 1.53))
  // Convex enamel highlights and a warmer enamel for the robot.
  robot.root.traverse((obj) => {
    if (!(obj instanceof T.Mesh) || !(obj.material instanceof T.MeshPhongMaterial)) return
    const mat = obj.material
    mat.shininess = 23
    if (mat.color.getHexString() === 'ffc309') mat.color.set('#ffb905')
  })
  const grad = ctx.createRadialGradient(64, 64, 1, 64, 64, 64)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(0.27, '#ffffffcb')
  grad.addColorStop(0.65, '#ffffff50')
  grad.addColorStop(1, '#ffffff00')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const smudge = new T.CanvasTexture(paint)
  const shade = (x: number, z: number, w: number, h: number, opacity: number) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: smudge,
        color: 0x33250f,
        transparent: true,
        depthWrite: false,
        opacity,
      }),
    )
    m.rotation.x = -Math.PI / 2
    m.position.set(x, -0.022, z)
    m.renderOrder = -10
    world.add(m)
    return m
  }
  shade(-1.24, -0.12, 5.65, 2.8, 0.43)
  shade(2.03, -0.17, 4.7, 2.61, 0.42)
  const left = shade(-1.88, 0.42, 1.88, 2.48, 0.92),
    right = shade(-0.91, 0.18, 1.84, 2.46, 0.92)
  const base = shade(1.97, 0.36, 2.71, 2.26, 0.86)
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: smudge,
      color: 0xffe657,
      transparent: true,
      opacity: 0.64,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  const light = new T.PointLight(0xffb730, 0.4, 4, 1.6)
  const star = new T.Mesh(
    badge(),
    new T.MeshPhongMaterial({ color: 0xffb713, emissive: 0x9e5401, specular: 0xffefa7, shininess: 20 }),
  )
  const magic = group(world)
  magic.add(glow, light, star)
  glow.position.z = -0.16
  glow.scale.set(1.4, 1.4, 1)
  const dustGeo = new T.OctahedronGeometry(1, 0)
  const dust = Array.from({ length: 28 }, (_, i) => {
    const m = new T.Mesh(
      dustGeo,
      new T.MeshBasicMaterial({
        color: i % 3 ? 0xfffbce : 0xffcb39,
        transparent: true,
        depthWrite: false,
      }),
    )
    world.add(m)
    return m
  })
  let W = 0,
    H = 0,
    clock = 0,
    frame = 0,
    prev = -1000,
    following = 0,
    pointer = 0,
    run = false,
    minimal = false
  let userBeat = -15,
    alternate = 0
  function resetSize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    W = w
    H = h
    renderer.setPixelRatio(Math.min(2, Math.max(window.devicePixelRatio || 1, 1.25), 1570 / w))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
  }
  const tween = (x: number, a: number, b: number) => smooth(clamp((x - a) / (b - a)))
  const bell = (x: number, a: number, b: number, c: number, d: number) =>
    tween(x, a, b) * (1 - tween(x, c, d))
  const bump = (x: number, a: number, b: number) => {
    const v = clamp((x - a) / (b - a))
    return 4 * v * (1 - v)
  }
  const blinkAt = (x: number, u: number) => Math.exp(-((x - u) ** 2) / 0.0037)
  function render(sec: number) {
    if (W !== canvas.clientWidth || H !== canvas.clientHeight) resetSize()
    if (!H) return
    const t = minimal ? 1.7 : sec
    const f = t % 14.4
    const u = t - userBeat
    const visiting = 1 - tween(t, 0.05, 2.45)
    const invited = bell(u, 0, 0.32, 1.22, 2.04)
    const meet = Math.max(
      0.8 * (1 - tween(f, 2.5, 3.65)),
      bell(f, 4.5, 5.44, 7.45, 8.5),
      0.8 * tween(f, 11.65, 14.4),
      invited,
    )
    const salutation = bell(f, 0.12, 0.66, 1.55, 2.22)
    const wave = Math.max(
      salutation,
      0.96 * bell(f, 4.65, 5.35, 6.46, 7.1),
      0.9 * bell(f, 9.25, 9.95, 10.75, 11.42),
      invited,
    )
    const up = Math.max(
      bump(f, 1.05, 1.82),
      0.42 * bump(f, 1.86, 2.35),
      bump(f, 5.78, 6.67),
      0.55 * bump(f, 7.22, 7.83),
      0.66 * bump(f, 10.2, 10.85),
      bump(u, 0.36, 1.23),
    )
    const dinoWave = Math.max(
      bell(f, 1.1, 1.65, 2.52, 3.05),
      bell(f, 5.91, 6.33, 7.18, 7.66),
      bell(f, 10.1, 10.54, 11.17, 11.64),
      bell(u, 0.62, 0.97, 1.56, 2.12),
    )
    const glee = Math.max(
      bell(f, 1.73, 1.99, 2.33, 2.63),
      bell(f, 6.23, 6.67, 7.12, 7.48),
      bell(f, 10.4, 10.78, 11.02, 11.47),
      bell(u, 0.8, 1, 1.28, 1.67),
    )
    const bob = Math.max(bump(f, 6.46, 7.06), bump(u, 0.84, 1.4) * (0.4 + 0.25 * alternate))
    const anticipation = bell(f, 6.14, 6.36, 6.43, 6.55) + 0.55 * bell(f, 6.99, 7.09, 7.15, 7.38)
    const lean = bell(f, 2.83, 3.48, 4.04, 4.82) + 0.65 * bell(f, 11.51, 12.3, 12.54, 13.41)
    const q = minimal ? 0 : following
    animate(robot, { pose: 'wait', reduced: minimal, start: 0, talking: false }, t * 1000)
    hero.rotation.y = 0.16 + 0.135 * meet + 0.028 * sin(1.2 * t)
    hero.position.y = 0.24 * bob
    robot.body.rotation.z = 0.055 * meet - 0.082 * wave - 0.1 * lean + 0.02 * sin(t * 2.2)
    robot.body.rotation.x = 0.025 + 0.085 * anticipation + 0.045 * meet
    robot.head.position.x = 0.079 * wave - 0.084 * lean
    robot.head.rotation.z = 0.063 + 0.105 * meet - 0.18 * lean + 0.038 * sin(t * 2.2 - 0.5)
    robot.head.rotation.y = -0.064 - 0.155 * meet - 0.17 * q + 0.075 * sin(t * 1.6)
    robot.head.rotation.x = -0.059 + 0.16 * meet + 0.067 * sin(t * 2.03) - 0.1 * up
    robot.head.position.y += 0.033 * sin(t * 2.68) - 0.09 * anticipation
    robot.face.gaze.value.set(-0.1 * meet - 0.075 * q, -0.025 * meet + 0.023 * sin(2 * t))
    robot.face.open.value =
      (1 - glee) * (1 - Math.max(blinkAt(f, 0.55), blinkAt(f, 4.11), blinkAt(f, 8.68), blinkAt(f, 12.8)))
    robot.face.joy.value = glee
    robot.face.voice.value = invited * (0.22 + 0.77 * Math.abs(sin(t * 13)))
    robot.cable.rotation.z += 0.06 * sin(t * 1.82 - 0.2)
    for (const limb of robot.limbs) {
      const { s, arm, elbow, hand, fingers, thumb, hip, foot, aerial } = limb
      const greet = s < 0 ? wave : 0.94 * bell(f, 2.9, 3.48, 4.06, 4.7)
      const swing = sin(7.2 * t + 0.7)
      arm.rotation.set(
        -0.21 - 0.08 * wave - 0.2 * greet,
        -0.08 * s,
        s * (0.39 + 0.054 * sin(t * 2.1) + 1.08 * greet + 0.52 * bob),
      )
      arm.scale.y = 1 + 0.24 * greet
      elbow.rotation.set(-0.4 + 0.3 * greet, 0, s * (-0.17 + 1.06 * greet + 0.2 * greet * swing))
      hand.rotation.set(
        0.05,
        s * (-0.48 + 0.63 * greet),
        s * (0.025 + greet * (0.71 + 0.36 * sin(10.8 * t - 0.2))),
      )
      fingers.forEach((finger, i) => {
        finger.rotation.x = -0.36 + 0.28 * greet
        finger.rotation.z = (i - 1) * 0.19 * greet
      })
      thumb.rotation.z = s * (0.6 + 0.41 * greet)
      if (greet > 0) salute(robot, limb, greet, t, hero.rotation.y)
      aerial.rotation.z += 0.054 * sin(t * 2.8 + s) + s * 0.14 * bob
      hip.rotation.x += 0.26 * bob
      foot.rotation.x -= 0.08 * bob
    }
    right.material.opacity = left.material.opacity = 0.85 - 0.52 * bob
    const turn = -0.24 - 0.3 * meet + 0.096 * sin(t * 1.8) + q * 0.09
    baby.root.position.set(1.97, 0.022, 0.27)
    baby.animate({
      t,
      look: turn,
      tilt: 0.062 + 0.088 * meet + 0.05 * sin(t * 2.73 - 0.65) - 0.16 * lean,
      hop: up,
      blink: Math.max(blinkAt(f, 0.85), blinkAt(f, 3.68), blinkAt(f, 7.14), blinkAt(f, 11.4)),
      joy: 0.45 + 0.5 * up + 0.05 * sin(t * 2),
      wave: dinoWave,
    })
    base.material.opacity = 0.87 - 0.1 * up
    const phase = u >= 0 && u < 2.35 ? u : f - 4.59
    const transfer = tween(phase, 0.22, 1.32)
    const lift = sin(Math.PI * transfer)
    magic.visible = phase >= 0 && phase < 2.32
    const sc = bell(phase, 0, 0.33, 1.63, 2.28)
    magic.position.set(
      0.17 + 1.83 * transfer,
      2.18 + 1.48 * transfer + 0.97 * lift + 0.07 * sin(t * 6),
      1.56 - 0.94 * transfer,
    )
    magic.scale.setScalar(Math.max(0.0001, sc * (0.93 + 0.075 * sin(phase * 12))))
    light.intensity = sc * 0.74
    star.rotation.set(0.08 * sin(t * 5), sin(phase * 7.1) * 0.78 + 0.27, 0.18 + sin(t * 3) * 0.25)
    dust.forEach((p, i) => {
      const a = i * 2.4,
        x = i / 28
      if (i < 12) {
        const k = clamp((phase - 1.27 - i * 0.014) / 0.94)
        p.position.set(
          1.94 + (k + 0.16) * cos(a),
          3.68 + sin(a) * k * 0.85 - 0.51 * k * k,
          1.21 + sin(i) * 0.25,
        )
        p.scale.setScalar(0.073 * sin(PI * k))
        p.scale.y *= 1.72
        p.rotation.z = a
        p.material.opacity = 0.92
        p.visible = k > 0 && k < 1
      } else {
        p.visible = true
        p.position.set(
          cos(a) * (3.55 + 1.82 * (i % 4)) + 0.21 * sin(t * 0.7 + i),
          0.42 + ((x * 28 * 0.79 + t * 0.18) % 3.23),
          -1.8 + sin(a) * 0.7,
        )
        p.scale.setScalar(0.012 + 0.018 * (1 + sin(t * 1.9 + i)))
        p.scale.y *= 1.5
        p.material.opacity = 0.51 + 0.29 * sin(t * 2 + i)
      }
    })
    // A small dolly-out. Keep the ground line stable, even on portrait screens.
    const span = Math.max(6.04, 7.92 / camera.aspect) * (1 - 0.034 * visiting + 0.007 * sin(t * 0.68))
    const height = span * 0.369
    camera.position.set(
      -1.23 * visiting - 0.27 * sin(t * 0.67) + 0.24 * q,
      height + 1.87 + visiting * 0.56,
      span * 1.95,
    )
    camera.lookAt(-0.05 + 0.095 * visiting, height, 0)
    camera.fov = (2 * Math.atan(span / (2 * camera.position.z)) * 180) / Math.PI
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  function tick(now: number) {
    if (!run) return
    frame = requestAnimationFrame(tick)
    if (now - prev < 1000 / 40 - 1) return
    const delta = prev < 0 ? 0 : Math.min(0.1, (now - prev) / 1000)
    prev = now
    const before = clock % 14.4
    clock += delta
    if (before < 5.08 && clock % 14.4 >= 5.08 && clock - userBeat > 2.35) onStar?.()
    following += (pointer - following) * (1 - Math.exp(-delta * 4))
    render(clock)
  }
  function toggle(on: boolean) {
    cancelAnimationFrame(frame)
    run = on
    prev = -1000
    if (on) frame = requestAnimationFrame(tick)
  }
  render(0)
  function show(on: boolean, calm = false) {
    minimal = calm
    if (on || calm) render(clock)
    toggle(on && !minimal)
  }
  return {
    show,
    pause() {
      toggle(false)
    },
    resume() {
      show(true)
    },
    wave() {
      userBeat = clock
      alternate = (alternate + 1) % 3
      if (!run) render(clock)
    },
    rewind() {
      clock = 0
      userBeat = -15
      prev = -1000
      render(0)
    },
    point(to: number) {
      pointer = to
    },
    resize() {
      resetSize()
      render(clock)
    },
    seek(t: number) {
      toggle(false)
      minimal = false
      clock = t
      render(t)
    },
    dispose() {
      toggle(false)
      disposeScene(scene, renderer)
    },
  }
}

export type Opening = ReturnType<typeof makeOpening>
