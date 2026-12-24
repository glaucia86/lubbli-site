import * as T from 'three'
import { group, makeAnimator, makeTeacher, type Motion } from './teacher'
import { disposeScene } from './dispose'

// Allow space for aerials and extended hands, including in narrow portrait views.
function frameCamera(camera: T.PerspectiveCamera, air: number) {
  const distance = Math.max(5.55, 4.88 / camera.aspect) / (2 * Math.tan(Math.PI / 12))
  camera.position.set(0, 4.38 + air * 0.48, distance + air * 1.06)
  camera.lookAt(0, 2.39 + air * 0.48, 0)
}

export function createView(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    canvas,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(30, 1, 0.01, 100)
  const world = group(scene)
  const actor = group(world)
  const model = makeTeacher()
  const animate = makeAnimator(model)
  actor.add(model.root)

  scene.add(new T.HemisphereLight(0xfff9f8, 0xffe2ee, 1.37))
  const key = new T.DirectionalLight(0xfff9ef, 1.83)
  key.position.set(-3.5, 6, 5)
  const rim = new T.DirectionalLight(0xffedcc, 2.86)
  rim.position.set(1.6, 3.5, -4.4)
  const fill = new T.DirectionalLight(0xd7e5ff, 0.65)
  fill.position.set(3, 1, 2)
  scene.add(key, rim, fill)
  const pad = document.createElement('canvas')
  pad.width = pad.height = 128
  const ctx = pad.getContext('2d')
  if (!ctx) {
    disposeScene(scene, renderer)
    throw new Error('Canvas 2D unavailable')
  }
  const radial = ctx.createRadialGradient(64, 64, 1, 64, 64, 64)
  radial.addColorStop(0, 'rgba(37,24,52,0.9)')
  radial.addColorStop(0.55, 'rgba(37,24,52,0.48)')
  radial.addColorStop(1, 'rgba(37,24,52,0)')
  ctx.fillStyle = radial
  ctx.fillRect(0, 0, 128, 128)
  const shadowTexture = new T.CanvasTexture(pad)
  const makeShadow = (x: number, y: number, z: number, w: number, h: number, opacity: number) => {
    const shadow = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ transparent: true, opacity, map: shadowTexture, depthWrite: false }),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.position.set(x, y, z)
    actor.add(shadow)
    return shadow
  }
  const shadow = makeShadow(0.04, 0.002, 0, 3.75, 2.34, 0.35)
  const contacts = [
    makeShadow(-0.48, 0.006, 0.15, 1.41, 1.77, 0.6),
    makeShadow(0.48, 0.006, 0.15, 1.41, 1.77, 0.6),
  ]
  let width = 0,
    height = 0,
    scale = 1,
    yaw = 0
  function resize() {
    if (renderer.xr.isPresenting) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  let motion: Motion = { pose: 'hello', start: 0, talking: false, reduced: false }
  let last = -100
  let updateXR: ((frame: XRFrame) => void) | undefined
  function render(now: number, frame?: XRFrame, still = false) {
    if (document.hidden) return
    if (!frame) {
      if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize()
      if (now - last < 1000 / (motion.pose === 'wait' ? 28 : 60) && now >= last) return
    } else updateXR?.(frame)
    last = now
    const air = animate(motion, now, still)

    if (!frame) frameCamera(camera, air)
    shadow.material.opacity = 0.35 - air * 0.23
    for (const c of contacts) c.material.opacity = 0.66 * Math.max(0, 1 - air * 8)
    const dt = Math.max(0, now - motion.start) / 1000
    const isCalm = motion.pose === 'wait' || motion.pose === 'hello'
    if (!motion.reduced && isCalm) {
      model.head.rotation.y += Math.sin(dt * 1.3) * 0.1 + yaw
      model.face.gaze.value.x += yaw * 0.68
      model.body.rotation.z += 0.035 * Math.sin(dt * 2)
    }
    actor.rotation.y = 0
    actor.scale.setScalar(scale)
    renderer.render(scene, camera)
  }
  resize()
  renderer.xr.enabled = true
  renderer.setAnimationLoop(render)
  return {
    pause() {
      renderer.setAnimationLoop(null)
    },
    resume() {
      renderer.setAnimationLoop(render)
    },
    actor,
    world,
    renderer,
    scene,
    resize,
    renderAt(now: number) {
      last = -Infinity
      render(now, undefined, true)
    },
    xrFrame(fn?: typeof updateXR) {
      updateXR = fn
    },
    motion(next: Motion) {
      motion = next
    },
    orient(s: number, angle: number) {
      scale = s
      yaw = angle
    },
    dispose() {
      updateXR = undefined
      disposeScene(scene, renderer)
    },
  }
}

export type View = ReturnType<typeof createView>
