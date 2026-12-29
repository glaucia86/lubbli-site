import * as T from 'three'
import type { Setting } from './clearing'
import type { Motion, Teacher, makeAnimator } from './teacher'
import type { makeDino } from './dino'

const { sin, cos, PI, exp, abs } = Math
const clamp = (t: number) => Math.max(0, Math.min(1, t))
const ease = (t: number) => t * t * (3 - 2 * t)
const pulse = (t: number, center: number, width: number) => exp(-(((t - center) / width) ** 2))

// Scene timing comes exclusively from the controller. A frozen clock holds the
// same pose, even if the XR camera keeps tracking while the game is paused.
export function makeCast(
  setting: Setting,
  robot: Teacher,
  dino: ReturnType<typeof makeDino>,
  animate: ReturnType<typeof makeAnimator>,
) {
  const crossing = setting === 'puddle'
  const robotFloor = crossing ? 0.244 : 0
  const robotX = crossing ? 2.68 : -1.42,
    robotZ = crossing ? -1.18 : -0.12
  const root = new T.Group()
  robot.root.name = 'Lubbli'
  dino.root.name = 'Triceratops'
  root.add(robot.root, dino.root)
  robot.root.scale.setScalar(crossing ? 0.705 : 0.801)
  robot.root.position.set(robotX, robotFloor, robotZ)
  robot.root.rotation.y = crossing ? -0.21 : 0.275
  dino.root.scale.setScalar(crossing ? 0.97 : 1.066)
  let arrived = false

  function pose(state: Motion, ms: number, still = false, yaw = 0) {
    const { actor, pose, reduced } = state
    if (pose === 'hello' || pose === 'listen' || (pose === 'jump' && actor === 'teacher'))
      arrived = false
    const babyMoves = actor !== 'teacher'
    const jumping = babyMoves && pose === 'jump'
    if ((jumping || pose === 'cheer') && crossing) arrived = true

    const now = reduced ? state.start + (state.duration ?? 1200) * 0.5 : ms
    const t = reduced ? 0 : now / 1000
    const u = clamp((now - state.start) / (state.duration ?? 1200))
    const progress = jumping ? clamp((u - 0.19) / 0.58) : 0
    const flight = 4 * progress * (1 - progress)
    const landing = jumping ? pulse(u, 0.802, 0.055) : 0
    const preparation = jumping ? pulse(u, 0.132, 0.068) : 0
    const crouch = preparation + 0.84 * landing
    // Once across, the baby jumps on the spot instead of starting from the other bank.
    const leap = crossing && !state.landed
    const lift = flight * (leap ? 1.42 : 1.04)
    const travel = jumping && leap ? progress : arrived ? 1 : 0
    const side = (state.variant ?? 0) % 2 === 0 ? 1 : -1
    const groove = babyMoves && pose === 'dance' ? sin(PI * u) : 0
    const beat = groove * sin(6 * PI * u + 0.46) * side
    const cheer = pose === 'cheer' ? sin(PI * u) : 0
    const spin = babyMoves && pose === 'spin' ? ease(u) * 2 * PI : 0
    const inviting = pose === 'hello' || pose === 'listen'
    const wave = inviting ? 0.84 : cheer
    const stride = crossing ? 3.56 * travel - 2.92 : 1.53
    const z = crossing ? 0.81 + (leap ? 0.37 * flight : 0) : 0.23
    const turn = crossing ? 0.44 - 0.36 * ease(travel) + (leap ? 0.73 * flight : 0) : -0.27
    const bob = 0.047 * cheer * (1 - cos(PI * 6 * u))

    dino.root.position.set(stride, lift + bob, z)
    dino.root.rotation.y = turn + 0.25 * beat + spin
    dino.animate({
      t,
      hop: flight,
      crouch,
      dance: beat,
      wave,
      look: -0.43 * turn + 0.057 * sin(t * 1.62) + 0.16 * beat + yaw * 0.29,
      tilt: -0.076 * turn + 0.066 * sin(t * 2.2 + 0.6) + 0.19 * beat + 0.12 * cheer * sin(u * PI * 5),
      pitch: 0.21 * crouch + 0.25 * (progress - 0.55) * flight - 0.08 * cheer,
      blink: reduced ? 0 : Math.max(Math.pow(Math.max(0, cos(t * 1.93 + 1.2)), 245), 0.72 * landing),
      joy: 0.46 + 0.52 * flight + 0.49 * cheer + 0.37 * abs(beat),
    })
    const teacherPose = actor === 'dino' && !inviting ? 'wait' : pose
    const height = animate({ ...state, pose: teacherPose }, now, still)
    if (teacherPose === 'wait' || teacherPose === 'listen') {
      robot.head.rotation.y += 0.091 * (stride - robotX) + yaw * 0.43
      robot.head.rotation.x += 0.19 - 0.15 * flight
      robot.face.gaze.value.x += -0.047 * stride
      robot.face.gaze.value.y += 0.042
    }
    return { height, lift: lift + bob }
  }
  return { root, pose, robot, dino }
}
