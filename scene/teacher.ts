import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

function enamel(color: string, shine = 0.215) {
  return new T.MeshPhongMaterial({
    color,
    specular: new T.Color(shine, shine, shine),
    shininess: 34,
  })
}

export function badge() {
  const outline = new T.Shape()
  const vertices = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5
    const r = i % 2 ? 0.139 : 0.256
    return new T.Vector2(Math.sin(a) * r, Math.cos(a) * r)
  })
  const center = (i: number) => vertices[i].clone().lerp(vertices[(i + 1) % 10], 0.5)
  const start = center(9)
  outline.moveTo(start.x, start.y)
  vertices.forEach((v, i) => {
    const m = center(i)
    outline.quadraticCurveTo(v.x, v.y, m.x, m.y)
  })
  return new T.ExtrudeGeometry(outline, {
    depth: 0.035,
    bevelThickness: 0.014,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 5,
  })
}

export function makeTeacher() {
  const root = new T.Group()
  const shell = enamel('#ffc309')
  const trim = enamel('#eb850b', 0.17)
  const ink = enamel('#242242', 0.085)
  const metal = enamel('#524c72', 0.58)
  const cobalt = enamel('#4048ea', 0.29)
  const iris = enamel('#8090ff', 0.25)
  const pearl = enamel('#fff7e6', 0.117)
  const coral = enamel('#ff4635', 0.43)
  const seam = enamel('#c3bedd', 0.15)
  const star = badge()
  const sphere = new T.SphereGeometry(1, 24, 16)
  const drum = new T.CylinderGeometry(1, 1, 1, 32)
  const boxes = new Map<string, RoundedBoxGeometry>()

  function mesh(p: T.Object3D, geo: T.BufferGeometry, mat: T.Material, x: number, y: number, z: number) {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    p.add(m)
    return m
  }
  function box(
    p: T.Object3D,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: number,
  ) {
    const id = [w, h, d, r].join(',')
    if (!boxes.has(id)) boxes.set(id, new RoundedBoxGeometry(w, h, d, r > 0.3 ? 6 : 3, r))
    return mesh(p, boxes.get(id)!, mat, x, y, z)
  }
  function ball(
    p: T.Object3D,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    h = r,
    d = r,
  ) {
    const m = mesh(p, sphere, mat, x, y, z)
    m.scale.set(r, h, d)
    return m
  }
  function cylinder(
    p: T.Object3D,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
  ) {
    const m = mesh(p, drum, mat, x, y, z)
    m.scale.set(r, h, r)
    return m
  }
  const pelvis = group(root, 0, 0.78)
  const body = group(pelvis)
  box(body, ink, 0, 0.087, 0, 1.22, 0.3, 0.86, 0.14)
  box(body, seam, 0, 0.476, 0, 1.51, 0.94, 1.053, 0.32)
  box(body, pearl, 0, 0.524, 0, 1.56, 0.955, 1.08, 0.315)
  cylinder(body, ink, 0, 1.061, 0, 0.492, 0.33)
  cylinder(body, cobalt, 0, 1.023, 0, 0.497, 0.071)
  // The two lights frame the star from Lubbli's wordmark.
  box(body, seam, 0, 0.485, 0.508, 1.052, 0.493, 0.118, 0.057)
  box(body, ink, 0, 0.503, 0.556, 1.046, 0.478, 0.145, 0.072)
  mesh(body, star, shell, 0, 0.509, 0.63).scale.setScalar(0.82)
  const lights = [-1, 1].map((side) =>
    box(
      body,
      new T.MeshBasicMaterial({ color: side < 0 ? '#8bf5ff' : '#ff8069' }),
      0.315 * side,
      0.506,
      0.63,
      0.209,
      0.13,
      0.03,
      0.014,
    ),
  )
  for (let i = -1; i <= 1; i++)
    box(body, ink, 0.126 * i, 0.52, -0.534, 0.055, i ? 0.175 : 0.318, 0.037, 0.017)

  // Root the cable in the back of the torso, so turning it never detaches the tip.
  const cable = group(body, 0.39, 0.395, -0.438)
  const route = new T.CubicBezierCurve3(
    new T.Vector3(),
    new T.Vector3(0.41, -0.19, -0.445),
    new T.Vector3(1.531, -0.116, -0.252),
    new T.Vector3(1.687, 1.018, -0.083),
  )
  mesh(cable, new T.TubeGeometry(route, 22, 0.059, 10, false), ink, 0, 0, 0)
  const tip = group(cable)
  tip.position.copy(route.v3)
  cylinder(tip, ink, 0, 0, 0, 0.099, 0.133)
  box(tip, cobalt, 0, 0.184, 0, 0.318, 0.397, 0.271, 0.074)
  box(tip, seam, 0, 0.443, 0, 0.214, 0.173, 0.11, 0.03)
  mesh(tip, star, pearl, 0, 0.189, 0.137).scale.setScalar(0.44)

  const head = group(body, 0, 2.238, 0)
  head.scale.x = 0.951
  box(head, ink, 0, 0, -0.168, 2.91, 2.154, 1.193, 0.491)
  box(head, shell, 0, 0, -0.397, 2.93, 2.17, 0.983, 0.467)
  box(head, shell, 0, 0, 0.148, 2.98, 2.218, 1.492, 0.514)
  // Recessed trim around the back and an embossed star on the battery hatch.
  box(head, ink, 0, 0, -0.278, 2.957, 2.181, 1.005, 0.496).scale.z = 0.38
  box(head, trim, 0, 0, -0.874, 1.47, 1.156, 0.137, 0.068)
  box(head, shell, 0, 0, -0.901, 1.42, 1.108, 0.125, 0.062)
  const stamp = mesh(head, star, pearl, 0, 0, -0.956)
  stamp.rotation.y = Math.PI
  stamp.scale.setScalar(1.7)
  const face = visor()
  box(head, trim, 0, -0.035, 0.619, 2.674, 1.86, 0.789, 0.39).scale.z = 0.836
  box(head, face.material, 0, -0.034, 0.735, 2.667, 1.854, 0.798, 0.391).scale.z = 0.722

  // The raised button is a miniature voice meter.
  box(head, ink, 0, 1.097, -0.035, 1.264, 0.155, 0.706, 0.07)
  box(head, pearl, 0, 1.268, -0.035, 1.221, 0.307, 0.683, 0.095)
  const meter = [-1, 0, 1].map((i) => box(head, ink, i * 0.116, 1.258, 0.301, 0.068, 0.17, 0.05, 0.025))

  const limbs = ([-1, 1] as const).map((s) => {
    const aerial = group(head, s * 1.274, 0.723, -0.07)
    ball(aerial, ink, 0, 0, 0, 0.157)
    cylinder(aerial, metal, 0, 0.281, 0, 0.042, 0.551)
    cylinder(aerial, ink, 0, 0.466, 0, 0.065, 0.079)
    ball(aerial, coral, 0, 0.579, 0, 0.158)
    const ear = group(head, s * 1.454, -0.05, -0.05)
    ear.rotation.y = (s * Math.PI) / 2
    cylinder(ear, ink, 0, 0, 0, 0.593, 0.215).rotation.x = Math.PI / 2
    box(ear, pearl, 0, 0, 0.157, 0.962, 1.123, 0.391, 0.194)
    cylinder(ear, iris, 0, 0, 0.36, 0.357, 0.045).rotation.x = Math.PI / 2
    ball(ear, cobalt, 0, 0, 0.372, 0.306, 0.306, 0.089)
    mesh(ear, star, pearl, 0, 0, 0.446).scale.setScalar(0.876)

    const hip = group(pelvis, s * 0.475, 0, 0)
    cylinder(hip, ink, 0, -0.146, 0, 0.222, 0.327)
    cylinder(hip, metal, 0, -0.173, 0, 0.239, 0.044)
    const foot = group(hip, 0, -0.3, 0)
    box(foot, ink, 0, -0.376, 0.152, 0.803, 0.208, 1.144, 0.097)
    box(foot, pearl, 0, -0.301, 0.152, 0.835, 0.152, 1.178, 0.075)
    box(foot, pearl, 0, -0.227, 0.152, 0.841, 0.194, 1.18, 0.096)
    box(foot, shell, 0, -0.117, 0.11, 0.787, 0.427, 1.024, 0.19)
    box(foot, pearl, 0, -0.17, 0.541, 0.782, 0.282, 0.448, 0.14)
    for (const i of [-1, 1]) {
      const lace = box(foot, ink, 0.064 * i, -0.159, 0.754, 0.133, 0.057, 0.048, 0.023)
      lace.rotation.z = i * 0.73
    }

    const arm = group(body, s * 0.771, 0.735, 0)
    ball(arm, ink, 0, 0, 0, 0.216)
    box(arm, pearl, 0, -0.241, 0, 0.466, 0.476, 0.475, 0.202)
    const elbow = group(arm, 0, -0.481, 0)
    ball(elbow, ink, 0, 0, 0, 0.153)
    cylinder(elbow, metal, 0, -0.147, 0, 0.14, 0.257)
    box(elbow, cobalt, 0, -0.233, 0, 0.435, 0.278, 0.439, 0.128)
    cylinder(elbow, iris, 0, -0.326, 0, 0.194, 0.046)
    const hand = group(elbow, 0, -0.371, 0)
    // Soft four-digit toy glove. Each finger overlaps the palm at its hinge.
    ball(hand, pearl, 0, -0.148, 0.015, 0.257, 0.232, 0.166)
    ball(hand, pearl, 0, -0.018, 0, 0.139, 0.119, 0.137)
    const fingers = [-1, 0, 1].map((i) => {
      const finger = group(hand, i * 0.144, -0.227 + 0.025 * Math.abs(i), 0.009)
      const length = i === 0 ? 0.302 : 0.249
      ball(finger, pearl, 0, -length * 0.41, 0.01, 0.091, length * 0.64, 0.103)
      return finger
    })
    const thumb = group(hand, s * 0.161, -0.089, 0.04)
    ball(thumb, pearl, 0, -0.081, 0.032, 0.107, 0.174, 0.113)
    return { s, hip, foot, arm, elbow, hand, fingers, thumb, aerial }
  })
  return { root, pelvis, body, head, face, meter, lights, cable, tip, limbs }
}

export type Teacher = ReturnType<typeof makeTeacher>

export type Word = 'hello' | 'jump' | 'dance' | 'spin'
type Pose = Word | 'wait' | 'listen' | 'cheer' | 'point'
export type Motion = {
  pose: Pose
  actor?: 'teacher' | 'dino' | 'both'
  start: number
  talking: boolean
  reduced: boolean
  duration?: number
  variant?: number
  landed?: boolean
}
const { sin, cos, PI } = Math
export const smooth = (n: number) => n * n * (3 - 2 * n)
export const clamp = (n: number) => Math.min(1, Math.max(0, n))

export function animate(m: Teacher, state: Motion, now: number) {
  const { pose, start, talking, reduced } = state
  const t = reduced ? 0 : now / 1000
  const u = clamp((now - start) / (state.duration || 1680))
  const v = sin(PI * smooth(u))
  const p = pose === 'jump' ? clamp((u - 0.19) / 0.58) : 0
  const crouch =
    pose === 'jump'
      ? Math.exp(-Math.pow((u - 0.15) / 0.075, 2)) + 0.8 * Math.exp(-Math.pow((u - 0.805) / 0.069, 2))
      : 0
  const leap = 4 * p * (1 - p)
  const dance = pose === 'dance' ? v : 0
  const style = reduced ? 0 : state.variant || 0
  const side = style === 1 ? -1 : 1
  const beat = side * sin((style === 2 ? 7 : 5) * PI * u) * dance
  const spin = pose === 'spin' ? v : 0
  const cheer = pose === 'cheer' ? v : 0
  const reach = pose === 'point' ? v : 0
  const hello = pose === 'hello' ? 1 : 0
  const listen = pose === 'listen' ? 1 : 0
  const wait = pose === 'wait' ? 1 : 0
  const amp = reduced ? 0.16 : 1
  const breath = 0.5 + 0.5 * sin(t * 2.41)
  const bounce = amp * ((style === 1 ? 0.77 : style === 2 ? 0.6 : 0.7) * leap + 0.086 * cheer)
  const turn = reduced ? spin * 0.57 : pose === 'spin' ? side * smooth(u) * PI * 2 : 0
  const rock = beat * amp

  m.pelvis.position.set(0.093 * rock - 0.028 * hello, 0.78 + bounce - 0.115 * crouch * amp, 0)
  m.pelvis.rotation.y = turn - 0.239 * hello + 0.25 * rock - 0.076 * wait
  m.body.rotation.set(
    0.03 * wait + 0.067 * listen + 0.126 * crouch * amp,
    0,
    -0.114 * rock + (style ? side * 0.075 * leap : 0),
  )
  m.head.position.y = 2.24 + breath * 0.026 - 0.047 * crouch * amp + 0.052 * leap * amp
  m.head.rotation.set(
    -0.069 - 0.052 * listen + 0.022 * sin(t * 2.4) - 0.116 * leap * amp + 0.09 * reach,
    -0.258 * hello + 0.046 * sin(t * 1.46) + 0.12 * listen - 0.23 * reach - 0.108 * rock,
    -0.097 * hello -
      0.158 * listen -
      0.057 * wait +
      0.019 * sin(t * 2.24) -
      0.092 * rock +
      0.075 * reach,
  )
  // Follow-through on the cable sits behind the hands, even as they change sides.
  m.cable.rotation.set(
    0.086 * sin(t * 1.76) - 0.19 * spin * amp,
    0.04 * sin(t * 1.58),
    0.041 * sin(t * 2.73) + 0.122 * rock + (0.071 * leap + 0.3 * Math.sqrt(spin)) * amp,
  )
  m.tip.rotation.z = -0.204 + 0.085 * sin(t * 2.73 - 0.45) - 0.205 * rock
  const blink = reduced ? 0 : Math.pow(Math.max(0, cos(t * 1.82)), 380)
  const joy = Math.max(cheer, 0.94 * leap, dance * clamp(rock * 3))
  m.face.open.value = (1 - blink) * (1 - joy)
  m.face.joy.value = joy
  m.face.gaze.value.set(
    0.109 * hello - 0.18 * reach + 0.021 * sin(t * 1.7),
    -0.13 * reach + 0.011 * cos(t * 2),
  )
  m.face.voice.value = talking && !listen ? 0.2 + 0.8 * Math.abs(sin(t * 12.6)) : 0
  m.meter.forEach((bar, i) => {
    bar.scale.y =
      (i === 1 ? 1.12 : 0.63) * (listen || talking ? 0.83 + 0.39 * sin(t * 8.1 + i * 2.1) : 1)
  })
  m.lights.forEach((lamp, i) => {
    lamp.scale.y = 1 + 0.25 * m.face.voice.value + 0.21 * joy + 0.12 * listen * sin(t * 3 + i * Math.PI)
  })
  for (const limb of m.limbs) {
    const { s, hip, foot, arm, elbow, hand, fingers, thumb, aerial } = limb
    const wave = s === -1 ? hello : 0
    const hear = s === 1 ? listen : 0
    const show = s === -1 ? reach : 0
    const lift = Math.max(0, s * rock)
    aerial.rotation.z =
      -s * (0.515 + 0.035 * sin(3 * t + s) + 0.25 * leap * amp - 0.24 * crouch * amp) + 0.28 * rock
    hip.rotation.set(
      -0.49 * lift + (style && s === side ? -0.35 : 0.49) * leap * amp,
      0,
      s * (0.035 + 0.26 * leap * amp) - rock * 0.14,
    )
    foot.position.y = -0.3 + 0.115 * crouch * amp + 0.177 * lift
    foot.rotation.set(
      0.63 * lift - 0.14 * leap * amp,
      0.066 * s,
      -hip.rotation.z + s * (0.19 * leap * amp + 0.14 * lift),
    )
    const out =
      0.48 +
      0.037 * sin(t * 2 + s) +
      wave * 1.06 +
      0.96 * hear +
      (1.13 + (style === 2 ? 0.48 * s : 0)) * spin +
      1.04 * cheer +
      (1.06 + (style ? 0.48 * s * side : 0)) * leap +
      (style === 1 ? 0.92 : 0.64) * dance +
      s * 0.466 * rock +
      0.42 * show
    const bend =
      -0.24 +
      0.055 * cos(t * 2.3 + s) +
      wave * (0.707 + 0.064 * sin(t * 5.7)) +
      0.893 * hear +
      0.64 * cheer +
      0.21 * spin +
      0.681 * leap +
      0.48 * dance +
      0.53 * show
    arm.scale.y = 1 + 0.206 * (wave + hear) + 0.142 * (cheer + leap)
    arm.rotation.set(-0.225 + 0.22 * wave - 0.344 * show - 0.351 * hear, -0.118 * s, s * out)
    elbow.rotation.set(-0.45 + 0.37 * wave - 0.29 * show - 0.19 * hear, 0, s * bend)
    hand.rotation.set(
      -0.042,
      s * (-0.23 + wave * 0.26),
      s * (wave * (1.09 + 0.287 * sin(t * 5.7)) + hear * 0.81 + 0.669 * (cheer + leap) + 0.46 * dance),
    )
    if (wave) salute(m, limb, wave, t, 0)
    const spread = wave + hear + cheer + leap + dance + show
    fingers.forEach((finger, i) => {
      finger.rotation.x = -0.6 * (1 - spread) - (show && i !== 0 ? show * 1.67 : 0)
      finger.rotation.z = (i - 1) * 0.237 * spread
    })
    thumb.rotation.z = s * (0.6 + 0.49 * spread)
  }
  return bounce
}

// Start a new gesture at the pose the child actually saw, including on a quick
// interruption. The visor and audio still respond immediately.
export function makeAnimator(m: Teacher) {
  const joints = [
    m.pelvis,
    m.body,
    m.head,
    m.cable,
    m.tip,
    ...m.limbs.flatMap(({ hip, foot, arm, elbow, hand, thumb, fingers, aerial }) => [
      hip,
      foot,
      arm,
      elbow,
      hand,
      thumb,
      ...fingers,
      aerial,
    ]),
  ]
  const saved = joints.map((j) => ({
    p: j.position.clone(),
    q: j.quaternion.clone(),
    s: j.scale.clone(),
  }))
  let lastPose: Pose | undefined,
    start = -Infinity,
    air = 0,
    previousAir = 0
  const easeMs = 220
  return (state: Motion, now: number, still = false) => {
    if (still || state.reduced) start = -Infinity
    else if (lastPose && lastPose !== state.pose) {
      start = now
      previousAir = air
      joints.forEach((j, i) => {
        saved[i].p.copy(j.position)
        saved[i].q.copy(j.quaternion)
        saved[i].s.copy(j.scale)
      })
    }
    lastPose = state.pose
    air = animate(m, state, now)
    if (now - start < easeMs) {
      const weight = 1 - smooth(clamp((now - start) / easeMs))
      joints.forEach((j, i) => {
        j.position.lerp(saved[i].p, weight)
        j.quaternion.slerp(saved[i].q, weight)
        j.scale.lerp(saved[i].s, weight)
      })
      air += (previousAir - air) * weight
    }
    return air
  }
}

// The display lives on the curved front of the robot in both 3D and WebXR.
// Draw its light in local coordinates so we never upload a texture per frame.
function visor() {
  const uniforms = {
    open: { value: 1 },
    joy: { value: 0 },
    voice: { value: 0 },
    gaze: { value: new T.Vector2() },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 local, direction, surface;
      void main() {
        local = position;
        surface = normalMatrix * normal;
        vec4 view = modelViewMatrix * vec4(position, 1.);
        direction = -view.xyz;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      varying vec3 local, direction, surface;
      uniform float open, joy, voice;
      uniform vec2 gaze;

      // Signed distance to a capsule centered at the origin.
      float capsule(vec2 p, vec2 halfLine, float radius) {
        return length(max(abs(p) - halfLine, vec2(0.))) - radius;
      }
      float light(float d, float halo) {
        float aa = max(fwidth(d), .002);
        return 1. - smoothstep(-.5 * aa, .5 * aa, d)
          + halo * exp(-max(0.,d) * 17.);
      }
      void main() {
        vec3 n = normalize(surface);
        vec3 v = normalize(direction);
        vec3 reflection = reflect(-v, n);
        float edge = 1. - max(0., dot(n, v));
        vec2 p = local.xy - gaze;
        vec2 symmetric = vec2(abs(p.x), p.y);
        vec2 eye = symmetric - vec2(.485, .075);
        eye.y += joy * (4.5 * eye.x * eye.x - .046);
        float radius = .035 + .084 * open;
        float eyes = capsule(eye, vec2(.139 * (1. - open), .150 * open), radius);
        float cheeks = capsule(symmetric - vec2(.772, -.219), vec2(.071, 0.), .032);
        vec2 lip = p - vec2(0., -.213);
        lip.y *= 1. - .225 * voice;
        float outer = max(length(lip) - .16, lip.y) - .021;
        float inner = .118 - length(lip - vec2(0.,voice * .169));
        float mouth = max(outer, inner);
        vec3 glow = vec3(.365, .966, 1.) * (light(eyes,.225) + light(mouth,.17));
        glow += vec3(.95,.086,.095) * light(cheeks,.19);

        // Soft reflections across a tinted glass cover, with a fine LED grid.
        vec3 glass = mix(vec3(.003,.004,.013), vec3(.009,.012,.032), local.y * .52 + .5);
        float strip = smoothstep(.46, .52, reflection.y) * (1. - smoothstep(.79, .96, reflection.y));
        float rim = smoothstep(.80, .999, abs(reflection.x)) * .037;
        glass += vec3(.57,.72,1.) * (strip * .157 + rim + .065 * edge * edge);
        glass += vec3(.11,.15,.26) * smoothstep(.46,.97,reflection.y) * .32;
        float mask = smoothstep(.09, .29, local.z);
        float grid = .5 + .5 * cos(local.x * 310.) * cos(local.y * 310.);
        float detail = 1. - smoothstep(.006, .014, fwidth(local.x));
        gl_FragColor = vec4(glass + mask * (glow * (1. - .075 * grid * detail)
          + .0017 * detail * grid), 1.);
        #include <colorspace_fragment>
      }
    `,
  })
  return { material, ...uniforms }
}

export function salute(
  robot: Teacher,
  limb: Teacher['limbs'][number],
  amount: number,
  t: number,
  yaw: number,
) {
  const { s, arm, elbow, hand, thumb, fingers } = limb
  const swing = Math.sin(t * 7.2 - 0.28)
  const w = amount
  // Only lift from the shoulder. Keep the forearm out from behind the face.
  arm.rotation.x += (-0.53 - arm.rotation.x) * w
  arm.rotation.y += (-s * 0.1 - arm.rotation.y) * w
  arm.rotation.z += (s * (1.25 + 0.03 * swing) - arm.rotation.z) * w
  arm.scale.y += (1.16 - arm.scale.y) * w
  elbow.rotation.x += (-0.57 - elbow.rotation.x) * w
  elbow.rotation.z += (s * (0.635 + 0.12 * swing) - elbow.rotation.z) * w
  const parent = new T.Quaternion()
    .setFromAxisAngle(new T.Vector3(0, 1, 0), -yaw)
    .multiply(robot.pelvis.quaternion)
    .multiply(robot.body.quaternion)
    .multiply(arm.quaternion)
    .multiply(elbow.quaternion)
  const aim = new T.Quaternion().setFromEuler(
    new T.Euler(-0.083, 0.16 * s, s * (2.62 + 0.225 * Math.sin(t * 7.2 - 0.78)), 'YXZ'),
  )
  const wrist = parent.invert().multiply(aim)
  hand.quaternion.slerp(wrist, w)
  thumb.rotation.z = s * (0.65 + 0.58 * w)
  fingers.forEach((digit, i) => {
    digit.rotation.x = -0.58 + 0.5 * w
    digit.rotation.z = (i - 1) * (0.07 + 0.16 * w)
  })
}
