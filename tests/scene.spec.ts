import { expect, test } from '@playwright/test'
import { makeCast } from '../scene/cast'
import { makeDino } from '../scene/dino'
import { makeAnimator, makeTeacher, type Motion } from '../scene/teacher'

function actors(mode: 'puddle' | 'stage') {
  const teacher = makeTeacher()
  return makeCast(mode, teacher, makeDino(true), makeAnimator(teacher))
}

const jump: Motion = {
  pose: 'jump',
  actor: 'dino',
  start: 0,
  duration: 1500,
  talking: false,
  reduced: false,
}

test('the teacher demonstrates first, then the baby crosses, pauses midair and lands', () => {
  const cast = actors('puddle')
  const baby = cast.dino.root
  const example = { ...jump, actor: 'teacher' as const }
  cast.pose(example, 720)
  const start = baby.position.clone()
  expect(start.x).toBeLessThan(0)
  expect(start.y).toBe(0)
  expect(cast.robot.pelvis.position.y).toBeGreaterThan(1)

  cast.pose(jump, 150)
  expect(baby.position).toEqual(start)
  cast.pose(jump, 720)
  const peak = baby.position.clone()
  expect(peak.y).toBeGreaterThan(1)
  expect(peak.x).toBeGreaterThan(start.x)
  const joints = () => {
    const matrices: number[] = []
    baby.updateMatrixWorld()
    baby.traverse((node) => matrices.push(...node.matrixWorld.elements))
    return matrices
  }
  const held = joints()
  cast.pose(jump, 720)
  expect(joints()).toEqual(held)

  cast.pose(jump, 1100)
  expect(baby.position.x).toBeGreaterThan(peak.x)
  expect(baby.position.y).toBeLessThan(peak.y)
  cast.pose(jump, 1500)
  const landing = baby.position.clone()
  expect(landing.y).toBe(0)
  expect(landing.x).toBeGreaterThan(0)
  cast.pose({ ...jump, pose: 'wait' }, 1600)
  expect(baby.position).toEqual(landing)
  // Another “Jump!” stays on this bank.
  cast.pose({ ...jump, landed: true }, 720)
  expect(baby.position.x).toBe(landing.x)
  expect(baby.position.z).toBe(landing.z)
  expect(baby.position.y).toBeGreaterThan(0.5)
  cast.pose({ ...jump, landed: true }, 1500)
  expect(baby.position).toEqual(landing)
  cast.pose(example, 0)
  expect(baby.position).toEqual(start)
})

test('the stage keeps the jump in place, dances, and can hold a reduced-motion pose', () => {
  const cast = actors('stage')
  const baby = cast.dino.root
  cast.pose(jump, 0)
  const start = baby.position.clone()
  cast.pose(jump, 720)
  expect(baby.position.x).toBe(start.x)
  expect(baby.position.y).toBeGreaterThan(0)
  cast.pose(jump, 1500)
  expect(baby.position).toEqual(start)

  const dance = { ...jump, pose: 'dance' as const }
  cast.pose(dance, 600)
  const first = baby.rotation.y
  cast.pose(dance, 850)
  expect(baby.rotation.y).not.toBeCloseTo(first)
  const still = { ...dance, reduced: true }
  cast.pose(still, 200)
  const paused = baby.rotation.y
  cast.pose(still, 1200)
  expect(baby.rotation.y).toBe(paused)
})
