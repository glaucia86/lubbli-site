import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { disposeScene } from './dispose'

// A small hinged toy. The surroundings are illustrated, so this canvas only
// redraws the box and leaf when a word changes or its container is resized.
export function makeHidingPlace(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) return
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 30)
  camera.position.set(3.6, 5.7, 10)
  camera.lookAt(0, 1.35, 0)
  const key = new T.DirectionalLight(0xfff3db, 2.25)
  key.position.set(-4, 7, 5)
  const rim = new T.DirectionalLight(0xfff4ee, 2.1)
  rim.position.set(3, 3, -5)
  scene.add(new T.HemisphereLight(0xfffeff, 0xffdcc2, 1.75), key, rim)

  function part(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color, roughness: 0.55 }))
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  function block(
    parent: T.Object3D,
    color: number,
    width: number,
    height: number,
    depth: number,
    x: number,
    y: number,
    z: number,
  ) {
    return part(parent, new RoundedBoxGeometry(width, height, depth, 2, 0.085), color, x, y, z)
  }

  // Hollow body with a contrasting inner lining. The lid pivots at the back.
  block(scene, 0xbd592c, 2.2, 0.17, 1.6, 0, 0.09, 0)
  for (const side of [-1, 1]) {
    block(scene, 0xffac33, 0.16, 1.13, 1.52, side * 1.03, 0.65, 0)
    block(scene, 0xffbe41, 2.23, 1.13, 0.16, 0, 0.65, side * 0.75)
    block(scene, 0xffda70, 0.18, 0.12, 1.52, side * 1.03, 1.17, 0)
    block(scene, 0xffda70, 2.24, 0.12, 0.18, 0, 1.17, side * 0.75)
  }
  block(scene, 0xd58131, 1.9, 0.98, 0.04, 0, 0.64, -0.66)
  const lid = new T.Group()
  scene.add(lid)
  lid.position.set(0, 1.23, -0.82)
  block(lid, 0x5521bc, 2.36, 0.2, 1.8, 0, 0.095, 0.82)
  block(lid, 0x8550ed, 2.35, 0.2, 1.79, 0, 0.18, 0.82)
  block(lid, 0x6b3ad8, 2.08, 0.035, 1.52, 0, 0.29, 0.82)

  const star = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5
    const r = i % 2 ? 0.145 : 0.28
    const x = Math.sin(angle) * r,
      y = Math.cos(angle) * r
    if (i === 0) star.moveTo(x, y)
    else star.lineTo(x, y)
  }
  star.closePath()
  function badge(scale: number, color: number, z: number) {
    const shape = new T.ExtrudeGeometry(star, {
      depth: 0.025,
      bevelSize: 0.02,
      bevelThickness: 0.015,
      bevelSegments: 3,
    })
    part(scene, shape, color, 0, 0.65, z).scale.setScalar(scale)
  }
  badge(1.38, 0xfff8d6, 0.85)
  badge(1, 0xff941c, 0.91)

  const leaf = new T.Group()
  scene.add(leaf)
  const blade = new T.Shape()
  blade.moveTo(-0.58, -0.35)
  blade.bezierCurveTo(-0.55, 0.36, 0.07, 0.53, 0.67, 0.45)
  blade.bezierCurveTo(0.54, -0.22, 0.1, -0.53, -0.58, -0.35)
  const bladeGeometry = new T.ExtrudeGeometry(blade, {
    depth: 0.07,
    bevelSize: 0.04,
    bevelThickness: 0.035,
    bevelSegments: 3,
  })
  part(leaf, bladeGeometry, 0x39b738, 0, 0, 0)
  function vein(x: number, y: number, x2: number, y2: number, r: number) {
    const tube = new T.CylinderGeometry(r * 0.65, r, Math.hypot(x2 - x, y2 - y), 9)
    part(leaf, tube, 0xd0f059, (x + x2) / 2, (y + y2) / 2, 0.11).rotation.z =
      Math.atan2(y2 - y, x2 - x) - Math.PI / 2
  }
  vein(-0.78, -0.49, 0.52, 0.36, 0.038)
  vein(-0.26, -0.14, -0.25, 0.16, 0.025)
  vein(-0.08, -0.03, 0.19, -0.07, 0.024)
  vein(0.1, 0.08, 0.15, 0.3, 0.024)

  // Interpolate through the same arc in either direction. The leaf clears
  // the rim before the lid moves; rapid taps reverse the current transition.
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let progress = 0,
    target = 0,
    frame = 0,
    last = 0
  function render() {
    const turn = T.MathUtils.smoothstep(progress, 0.3, 0.72)
    lid.rotation.x = -1.48 * (1 - turn)
    const lift = Math.sin(Math.PI * progress)
    leaf.position.set(0.32 * lift, 1.33 + 0.48 * progress + 1.08 * lift, 0.12 + 0.48 * lift)
    leaf.rotation.set(-0.22 - 1.09 * progress, 0.24 * lift, 0.18 * lift)
    renderer.render(scene, camera)
  }
  function animate(now: number) {
    frame = 0
    const step = Math.min(1, Math.max(0, now - last) / 610)
    last = now
    progress = motion.matches ? target : T.MathUtils.clamp(target, progress - step, progress + step)
    render()
    if (progress !== target) frame = requestAnimationFrame(animate)
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    // Frame the raised lid with extra sky without lifting the base off its shadow.
    const halfHeight = Math.max(2.06, (2.06 * h) / w)
    camera.top = halfHeight + 0.09
    camera.right = (halfHeight * w) / h
    camera.left = -camera.right
    camera.bottom = -halfHeight + 0.09
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    render()
  }
  const observer = new ResizeObserver(resize)
  resize()
  observer.observe(canvas)
  return {
    show(position: 'in' | 'on', immediate = false) {
      target = position === 'in' ? 0 : 1
      cancelAnimationFrame(frame)
      if (immediate || motion.matches || target === progress) {
        progress = target
        render()
      } else {
        last = performance.now()
        frame = requestAnimationFrame(animate)
      }
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      disposeScene(scene, renderer)
    },
  }
}
