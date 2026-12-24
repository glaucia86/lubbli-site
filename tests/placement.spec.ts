import { expect, test } from '@playwright/test'
import { Group, Matrix4, Scene } from 'three'
import { placeOnTable, type Placement } from '../scene/ar'
import type { View } from '../scene/view'

test('WebXR places Lubbli on a horizontal surface and keeps him there until reset', async () => {
  const world = new Group()
  const scene = new Scene().add(world)
  const states: Placement[] = []
  let onFrame: ((frame: XRFrame) => void) | undefined
  let cancelled = false
  const hits = {
    cancel: () => {
      cancelled = true
    },
  }
  const session = {
    requestReferenceSpace: async () => ({}),
    requestHitTestSource: async () => hits,
  } as unknown as XRSession
  const xr = { setReferenceSpaceType() {}, async setSession() {}, getReferenceSpace: () => ({}) }
  const view = {
    world,
    scene,
    renderer: { xr },
    xrFrame(fn: typeof onFrame) {
      onFrame = fn
    },
  } as unknown as View
  const controls = await placeOnTable(session, view, (state) => states.push(state))

  function detect(x: number, tilt = 0) {
    const position = { x, y: -0.6, z: -1 }
    const matrix = new Matrix4().makeRotationX(tilt).setPosition(x, position.y, position.z).elements
    onFrame!({
      getHitTestResults: () => [{ getPose: () => ({ transform: { position, matrix } }) }],
      getViewerPose: () => ({ transform: { position: { x: 0, y: 0, z: 0 } } }),
    } as unknown as XRFrame)
  }

  detect(1)
  detect(1, Math.PI / 2) // A wall must invalidate the previous tabletop hit.
  expect(controls.place()).toBe(false)
  expect(world.visible).toBe(false)
  detect(1)
  expect(controls.place()).toBe(true)
  expect(world.visible).toBe(true)
  expect(world.scale.toArray()).toEqual([0.046, 0.046, 0.046])
  detect(-1) // Moving the camera must not move the placed character.
  expect(world.position.toArray()).toEqual([1, -0.6, -1])
  expect(world.rotation.y).toBeCloseTo(-Math.PI / 4)

  controls.reset()
  expect(world.visible).toBe(false)
  expect(controls.place()).toBe(false)
  detect(-1)
  expect(controls.place()).toBe(true)
  expect(world.position.toArray()).toEqual([-1, -0.6, -1])
  expect(world.rotation.y).toBeCloseTo(Math.PI / 4)
  expect(states).toEqual(['ready', 'scanning', 'ready', 'placed', 'scanning', 'ready', 'placed'])
  controls.dispose()
  expect(onFrame).toBeUndefined()
  expect(cancelled).toBe(true)
})
