import * as T from 'three'
import { group, makeAnimator, makeTeacher, type Motion } from './teacher'
import { makeDino } from './dino'
import { makeCast } from './cast'
import { makeClearing, type Setting } from './clearing'
import { disposeScene } from './dispose'

export function createView(canvas: HTMLCanvasElement, mode: Setting = 'stage') {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    canvas,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(27, 1, 0.01, 100)
  const world = group(scene)
  const actor = group(world, 0, 0.389)
  const model = makeTeacher()
  const cast = makeCast(mode, model, makeDino(true), makeAnimator(model))
  actor.add(makeClearing(mode), cast.root)
  const pond = mode === 'puddle'

  scene.add(new T.HemisphereLight(0xfffaf3, 0xffe3ce, 1.53))
  const key = new T.DirectionalLight(0xfff7ed, 1.85)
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
  radial.addColorStop(0, 'rgba(32,30,43,0.95)')
  radial.addColorStop(0.52, 'rgba(32,30,43,0.48)')
  radial.addColorStop(1, 'rgba(32,30,43,0)')
  ctx.fillStyle = radial
  ctx.fillRect(0, 0, 128, 128)
  const shadowTexture = new T.CanvasTexture(pad)
  function shadow(width: number, depth: number) {
    const plane = new T.Mesh(
      new T.PlaneGeometry(width, depth),
      new T.MeshBasicMaterial({ transparent: true, map: shadowTexture, depthWrite: false }),
    )
    plane.rotation.x = -Math.PI / 2
    actor.add(plane)
    return plane
  }
  const shade = shadow(2.58, 1.52)
  const babyShade = shadow(2.52, 1.68)
  shade.position.copy(model.root.position)
  shade.position.y += 0.047

  let width = 0,
    height = 0,
    yaw = 0,
    last = -Infinity,
    lastPoseTime = -Infinity
  function resize() {
    if (renderer.xr.isPresenting) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    last = -Infinity
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, 1680 / width))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // Fit the whole island, including the jump's apex, in both orientations.
    const span = Math.max(pond ? 6.8 : 6.24, (pond ? 9.95 : 7.97) / camera.aspect)
    const distance = span / (2 * Math.tan((camera.fov * Math.PI) / 360))
    const angle = pond ? 0.34 : 0.235
    const target = pond ? 1.62 : 2.02
    camera.position.set(0, target + distance * Math.sin(angle), distance * Math.cos(angle))
    camera.lookAt(0, target, 0)
    camera.updateProjectionMatrix()
  }
  let motion: Motion = { pose: 'hello', start: 0, talking: false, reduced: false }
  let clock: (() => number) | undefined
  let updateXR: ((frame: XRFrame) => void) | undefined
  function render(time: number, frame?: XRFrame, still = false) {
    if (document.hidden) return
    const now = still ? time : (clock?.() ?? time)
    if (frame) updateXR?.(frame)
    else {
      if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize()
      if (!width || !height) return
      // Keep the paused image on screen without draining the phone's battery.
      // XR still redraws each frame because the viewer can move around the toy.
      if (!still && last !== -Infinity && (motion.reduced || lastPoseTime === now)) return
      if (!still && time - last < 1000 / (motion.pose === 'wait' ? 27 : 60) - 1 && time >= last) return
    }
    last = time
    lastPoseTime = now
    const { height: air, lift } = cast.pose(motion, now, still, motion.reduced ? 0 : yaw)
    shade.material.opacity = 0.66 - air * 0.37
    const { x, z } = cast.dino.root.position
    babyShade.position.set(x, pond && Math.abs(x + 1.14) < 1.21 ? 0.1 : 0.015, z + 0.04)
    babyShade.material.opacity = 0.68 - lift * 0.33
    babyShade.scale.setScalar(1 + lift * 0.19)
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
    ready: () => renderer.compileAsync(scene, camera),
    setClock(read: () => number) {
      clock = read
    },
    renderAt(now: number) {
      render(now, undefined, true)
    },
    xrFrame(fn?: typeof updateXR) {
      updateXR = fn
    },
    motion(next: Motion) {
      motion = next
      last = -Infinity
    },
    orient(scale: number, angle: number) {
      actor.scale.setScalar(scale)
      yaw = angle
    },
    dispose() {
      updateXR = undefined
      clock = undefined
      disposeScene(scene, renderer)
    },
  }
}
export type View = ReturnType<typeof createView>
