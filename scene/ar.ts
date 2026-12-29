import { DoubleSide, Group, Mesh, MeshBasicMaterial, RingGeometry } from 'three'
import type { View } from './view'

export type Placement = 'scanning' | 'ready' | 'placed'

// Use the viewer ray for the reticle, then freeze the character in local space.
export async function placeOnTable(
  session: XRSession,
  view: Pick<View, 'renderer' | 'world' | 'scene' | 'xrFrame'>,
  update: (next: Placement) => void,
  { scale, width, depth } = { scale: 0.046, width: 2.02, depth: 1.1 },
) {
  const { renderer, world, scene } = view
  const xr = renderer.xr
  world.visible = false
  xr.setReferenceSpaceType('local')
  await xr.setSession(session)
  const viewer = await session.requestReferenceSpace('viewer')
  const hits = await session.requestHitTestSource?.({ space: viewer })
  if (!hits) throw new Error('Hit testing is unavailable')
  const ring = new Group()
  // Preview the full clearing footprint, aligned with the viewer before placement.
  ring.scale.set(width, 1, depth)
  for (const [inner, outer, color] of [
    [0.068, 0.083, 0x592cce],
    [0.071, 0.08, 0xffffff],
  ]) {
    const mesh = new Mesh(
      new RingGeometry(inner, outer, 56),
      new MeshBasicMaterial({ color, side: DoubleSide }),
    )
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = color === 0xffffff ? 0.001 : 0
    ring.add(mesh)
  }
  ring.visible = false
  scene.add(ring)
  let placed = false
  view.xrFrame((frame) => {
    if (placed) return
    const space = xr.getReferenceSpace()
    if (!space) return
    const pose = frame.getHitTestResults(hits)[0]?.getPose(space)
    const viewerPose = frame.getViewerPose(space)
    // The second matrix column is the surface normal. Skip walls and steep slopes.
    const horizontal = Boolean(pose && viewerPose && pose.transform.matrix[5] > 0.94)
    if (horizontal !== ring.visible) {
      ring.visible = horizontal
      update(horizontal ? 'ready' : 'scanning')
    }
    if (!horizontal || !pose || !viewerPose) return
    const { x, y, z } = pose.transform.position
    ring.position.set(x, y, z)
    const eye = viewerPose.transform.position
    ring.rotation.y = Math.atan2(eye.x - x, eye.z - z)
  })
  return {
    place() {
      if (!ring.visible) return false
      placed = true
      world.position.copy(ring.position)
      world.scale.setScalar(scale)
      world.rotation.y = ring.rotation.y
      ring.visible = false
      world.visible = true
      update('placed')
      return true
    },
    reset() {
      placed = false
      ring.visible = false
      world.visible = false
      update('scanning')
    },
    dispose() {
      view.xrFrame()
      ring.removeFromParent()
      // A session that has already ended also invalidates its hit test source.
      try {
        hits.cancel()
      } catch {}
    },
  }
}
