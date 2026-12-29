import * as T from 'three'

// The hatched rig is also sampled by the Node Quick Look exporter. Only the
// opening needs the canvas-painted egg. Local +Z faces the audience.
export function makeDino(hatched = false) {
  const root = new T.Group()
  const group = (parent: T.Object3D, x = 0, y = 0, z = 0) => {
    const joint = new T.Group()
    joint.position.set(x, y, z)
    parent.add(joint)
    return joint
  }
  const { PI, cos, sin, sqrt, abs, max, min, pow, exp } = Math
  const TAU = PI * 2
  const sat = (n: number) => min(1, max(0, n))
  const mesh = (parent: T.Object3D, geo: T.BufferGeometry, mat: T.Material, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  const vinyl = (color: string, luster = 0.075, shine = 24, vertexColors = false) =>
    new T.MeshPhongMaterial({
      color,
      specular: new T.Color(luster, luster, luster),
      shininess: shine,
      vertexColors,
    })
  const sphere = new T.SphereGeometry(1, 28, 20)
  const oval = (
    parent: T.Object3D,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) => {
    const m = mesh(parent, sphere, mat, x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  // Grid with welded normals at the texture seam.
  function surface(
    cols: number,
    rows: number,
    point: (u: number, v: number, j: number) => number[],
    flip = false,
  ) {
    const vertices: number[] = [],
      colors: number[] = [],
      faces: number[] = [],
      uvs: number[] = []
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          v = j / rows
        const [x, y, z, r = 1, g = 1, b = 1, vt = v] = point(u, v, j)
        vertices.push(x, y, z)
        colors.push(r, g, b)
        uvs.push(u, vt)
        if (i === cols || j === rows) continue
        const a = i + j * (cols + 1),
          b0 = a + cols + 1
        if (flip) faces.push(a, b0, a + 1, a + 1, b0, b0 + 1)
        else faces.push(a, a + 1, b0, a + 1, b0 + 1, b0)
      }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    geo.setIndex(faces)
    geo.computeVertexNormals()
    const normals = geo.attributes.normal
    for (let j = 0; j <= rows; j++) {
      const a = j * (cols + 1),
        b = a + cols
      const n = new T.Vector3(
        normals.getX(a) + normals.getX(b),
        normals.getY(a) + normals.getY(b),
        normals.getZ(a) + normals.getZ(b),
      ).normalize()
      normals.setXYZ(a, n.x, n.y, n.z)
      normals.setXYZ(b, n.x, n.y, n.z)
    }
    return geo
  }

  // Ovoid of revolution with a narrow rolled lip, broken at different heights.
  // The inside uses the same contour as the painted outer shell.
  function shell(parent: T.Object3D, top: boolean) {
    const paint = document.createElement('canvas')
    paint.width = top ? 512 : 1024
    paint.height = top ? 128 : 256
    const ctx = paint.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D unavailable')
    ctx.fillStyle = '#fff1d2'
    ctx.fillRect(0, 0, paint.width, paint.height)
    const spots = top
      ? [
          [0.53, 0.51, 0.065, 0.185, -0.45],
          [0.31, 0.56, 0.053, 0.194, 0.28],
          [0.74, 0.42, 0.058, 0.2, 0.25],
          [0.16, 0.38, 0.069, 0.152, 0.6],
          [0.92, 0.49, 0.055, 0.14, 0.12],
        ]
      : [
          [0.356, 0.766, 0.055, 0.154, -0.29],
          [0.549, 0.64, 0.067, 0.149, 0.56],
          [0.448, 0.435, 0.039, 0.106, 0.08],
          [0.708, 0.765, 0.033, 0.104, -0.43],
          [0.81, 0.4, 0.048, 0.15, 0.12],
          [0.126, 0.42, 0.059, 0.15, -0.33],
          [0.225, 0.66, 0.035, 0.126, 0.61],
          [0.948, 0.61, 0.042, 0.112, 0.19],
        ]
    for (const [u, v, rx, ry, a] of spots) {
      const x = u * paint.width,
        y = (1 - v) * paint.height
      ctx.beginPath()
      ctx.ellipse(x, y, rx * paint.width, ry * paint.height, a, 0, TAU)
      ctx.fillStyle = '#51d5c2'
      ctx.fill()
    }
    const tex = new T.CanvasTexture(paint)
    tex.colorSpace = T.SRGBColorSpace
    const mat = vinyl('#ffffff', 0.055, 28, true)
    mat.map = tex
    const N = 24
    const span = top ? 1.23 : 1.715
    const h = top ? 0.67 : 1.13
    const r = top ? 0.712 : 1.105
    const roll = top ? 0.063 : 0.077
    // Each row describes meridian fraction, inset and baked occlusion.
    const profile: number[][] = []
    for (let i = 0; i <= N; i++) {
      const v = i / N
      profile.push([v, 0, top ? 1 : 0.75 + 0.25 * sat(v * 1.65)])
    }
    for (let j = 1; j <= 6; j++) {
      const f = j / 6
      profile.push([
        1 + (roll / (2 * h * span)) * sin(f * PI),
        roll * 0.5 * (1 - cos(f * PI)),
        1 - 0.17 * f,
      ])
    }
    for (let j = N - 1; j >= 0; j--) {
      const v = j / N
      profile.push([v, roll, 0.39 + 0.43 * pow(v, 6)])
    }
    const g = surface(
      156,
      profile.length - 1,
      (u, _v, j) => {
        const a = (u - 0.5) * TAU
        const zigzag = (2 / PI) * Math.asin(0.972 * cos(a * 13 + 0.35 + 0.19 * sin(3 * a)))
        const [f, inset, lum] = profile[j]
        const theta =
          0.0001 +
          f * (span - 0.0001) +
          pow(f, 6) * ((top ? 0.124 : 0.109) * zigzag + 0.023 * sin(a * 4))
        const rad = (r - inset) * sin(theta)
        const y = (top ? 1 : -1) * (h - inset) * cos(theta)
        const paw = top ? 0 : 0.29 * exp(-pow((abs(a) - 0.473) / 0.257, 2) - pow((y - 0.245) / 0.178, 2))
        const light = lum * (j <= N ? 1 : 0.96) * (1 - paw)
        return [
          rad * sin(a),
          y,
          0.96 * rad * cos(a),
          light,
          0.97 * light + 0.03 * lum * lum,
          light * (0.86 + 0.14 * lum),
          min(theta / span, 1),
        ]
      },
      top,
    )
    return mesh(parent, g, mat)
  }
  if (!hatched) {
    const bowl = shell(root, false)
    bowl.position.y = 1.042
    bowl.scale.y = 0.953
    bowl.rotation.z = -0.026
    bowl.rotation.y = -0.021
  }

  const baby = group(root)
  const bust = group(baby, 0, 1.09, 0)
  const face = group(baby, 0, 1.94, 0.042)
  const mint = vinyl('#8cd983'),
    belly = vinyl('#e4efae'),
    cream = vinyl('#ffefc5')
  const greenBody = vinyl('#7bc379')
  const eyeWhite = vinyl('#fff2cd', 0.07),
    brown = vinyl('#774322', 0.1, 42),
    black = vinyl('#311b1b', 0.105, 54)
  const dot = new T.MeshBasicMaterial({ color: '#fffdf4' })
  const honey = vinyl('#c29048', 0.02)
  const cocoa = vinyl('#4f211f', 0.025),
    berry = vinyl('#fe8265', 0.035)
  const paintMat = vinyl('#ffffff', 0.061, 24, true)
  const torso = surface(58, 36, (u, v) => {
    const a = u * TAU,
      b = (v - 0.5) * (PI - 0.0001)
    const x = sin(a) * cos(b),
      y = sin(b),
      z = cos(a) * cos(b)
    const shoulders = exp(-pow((abs(x) - 0.63) / 0.39, 2) - pow((y - 0.245) / 0.26, 2))
    const collar = exp(-pow((y - 0.53) / 0.347, 2))
    const edge = exp(-pow((y - 0.04) / 0.225, 2))
    const shade =
      (1 - 0.45 * collar - 0.105 * edge) *
      (1 - 0.42 * shoulders) *
      (0.78 + 0.22 * (0.5 + 0.5 * Math.tanh(5.9 * (y - 0.05))))
    return [0.768 * x, 0.759 * y, 0.728 * z, shade, shade, shade]
  })
  const skin = greenBody.clone()
  skin.vertexColors = true
  const bib = belly.clone()
  bib.vertexColors = true
  mesh(bust, torso, skin, 0, 0, -0.02)
  mesh(bust, torso, bib, 0, -0.048, 0.381).scale.set(0.634, 0.699, 0.539)

  // A single fluted frill with raised lobes and deeper coral toward the neck.
  const crest = surface(
    156,
    28,
    (u, v) => {
      const a = (u - 0.5) * TAU
      const b = (v - 0.5) * (PI - 0.0001)
      const scallop = sqrt(0.55 + 0.45 * cos(12 * a + 0.11 * sin(2 * a)))
      const k = cos(b)
      const s = (0.894 + scallop * 0.136) * k
      const zz = 0.225 * sin(b) - 0.062 * k + 0.105 * pow(s, 2) + 0.14 * (scallop - 1) * k * k
      const lum = 0.38 + 0.36 * pow(k, 3) + 0.32 * scallop
      return [
        s * sin(a) * 1.088,
        s * cos(a) * 0.941,
        zz,
        lum * 1.035,
        lum * (0.103 + 0.105 * scallop),
        lum * (0.045 + 0.053 * scallop),
      ]
    },
    true,
  )
  const frill = mesh(face, crest, paintMat, 0, 0.066, -0.297)
  frill.rotation.x = -0.1

  const headGeo = surface(118, 72, (u, v) => {
    const a = (u - 0.5) * TAU,
      b = (v - 0.5) * (PI - 0.0001)
    const y = sin(b)
    const wide = cos(b) * (1 - 0.083 * y)
    const x = wide * sin(a),
      z = cos(b) * cos(a)
    const cheek = exp(-pow((abs(x) - 0.73) / 0.15, 2) - pow((y + 0.253) / 0.15, 2)) * sat(z * 5)
    // Bake soft contact darkening around inset eyes, beak, horns, and under the hat.
    const nose = exp(-pow(x / 0.398, 2) - pow((y + 0.186) / 0.374, 2)) * sat(z * 4)
    const socket =
      exp(-pow(pow((abs(x) - 0.504) / 0.235, 2) + pow((y - 0.024) / 0.339, 2), 1.42)) * sat(z * 3)
    const horn = exp(-pow((abs(x) - 0.477) / 0.256, 2) - pow((y - 0.647) / 0.24, 2)) * sat(z * 4)
    const capShade = exp(-pow(x / 0.752, 2) - pow((y - 0.989) / 0.24, 2))
    const shade =
      (0.637 + 0.363 * sat((z + 0.1) * 1.56)) *
      (1 - 0.42 * nose) *
      (1 - 0.54 * socket) *
      (1 - 0.6 * horn) *
      (1 - 0.39 * capShade)
    return [
      x * 0.816,
      y * 0.706,
      z * 0.701,
      (0.27 + 0.41 * cheek) * shade,
      (0.718 - 0.196 * cheek) * shade,
      (0.22 - 0.041 * cheek) * shade,
    ]
  })
  mesh(face, headGeo, paintMat)
  const crown = group(face, 0.004, 0.415, -0.259)
  if (!hatched) {
    const cap = shell(crown, true)
    crown.rotation.set(-0.044, 0.08, -0.095)
    cap.scale.set(1.046, 1.038, 1.066)
  }

  // Soft rounded keratin horns, including the small horn on the muzzle.
  const hornGeo = surface(32, 23, (u, t) => {
    const a = TAU * u,
      b = (t - 0.5) * (PI - 0.0001)
    const f = (sin(b) + 1) * 0.5
    const rad = 0.194 * cos(b) * (1.302 - 0.705 * f)
    const light = 0.65 + 0.35 * sat(f * 3)
    return [
      rad * sin(a),
      0.535 * f - 0.068,
      rad * cos(a) + f * f * 0.044,
      light,
      light * (0.405 + 0.196 * f),
      light * (0.115 + 0.157 * f),
    ]
  })
  const eyes: T.Group[] = []
  for (const s of [-1, 1]) {
    const horn = mesh(face, hornGeo, paintMat, 0.406 * s, 0.45, 0.275)
    horn.rotation.set(0.39, 0, -s * 0.347)
    // eye origin follows the curvature of the cheeks
    const socket = group(face, 0.414 * s, 0.018, 0.566)
    socket.rotation.y = s * 0.437
    const eye = group(socket)
    eyes.push(eye)
    oval(eye, eyeWhite, 0, 0, 0, 0.158, 0.181, 0.078)
    oval(eye, brown, -s * 0.012, 0, 0.035, 0.145, 0.164, 0.09)
    oval(eye, black, -s * 0.013, 0.013, 0.068, 0.129, 0.14, 0.081)
    oval(eye, dot, -0.037, 0.059, 0.119, 0.041, 0.042, 0.027)
    oval(eye, dot, 0.04, -0.035, 0.128, 0.014, 0.014, 0.012)
  }

  const smile = group(face, 0, -0.245, 0.656)
  smile.rotation.x = 0.356
  const laugh = surface(38, 18, (u, v) => {
    const a = u * TAU,
      b = (v - 0.5) * (PI - 0.0001)
    const x = sin(a) * cos(b),
      y = sin(b)
    return [
      0.283 * x * (1 + 0.139 * y),
      0.168 * y + 0.071 * x * x,
      0.066 * cos(a) * cos(b) - 0.048 * x * x,
    ]
  })
  mesh(smile, laugh, cocoa)
  oval(smile, berry, 0, -0.092, 0.044, 0.146, 0.067, 0.032)
  for (const s of [-1, 1]) {
    oval(smile, cream, 0.163 * s, 0.107, 0.033, 0.045, 0.074, 0.039)
  }
  const snout = group(face, 0, -0.014, 0.695)
  oval(snout, cream, 0, 0, 0.017, 0.311, 0.221, 0.256)
  const noseHorn = mesh(snout, hornGeo, paintMat, 0, 0.153, 0.071)
  noseHorn.scale.set(0.547, 0.568, 0.572)
  noseHorn.rotation.x = 0.23
  for (const s of [-1, 1]) {
    const nostril = oval(snout, honey, s * 0.147, 0.041, 0.237, 0.043, 0.027, 0.014)
    nostril.rotation.set(-0.19, s * 0.39, -s * 0.36)
  }
  const handGeo = surface(32, 22, (u, v) => {
    const a = u * TAU,
      b = (v - 0.5) * (PI - 0.0001)
    const x = sin(a) * cos(b),
      y = sin(b),
      z = cos(a) * cos(b)
    const shade =
      (0.65 + 0.35 * sat(y + 0.5)) * (1 - 0.35 * sat(z + 0.1) * exp(-pow((y + 0.27) / 0.42, 2)))
    return [0.231 * x, 0.189 * y, 0.226 * z, shade, shade, shade]
  })
  const handSkin = mint.clone()
  handSkin.vertexColors = true
  const hands = [-1, 1].map((s) => {
    const arm = group(baby, 0.49 * s, 1.25, 0.25)
    const elbow = group(arm, 0, 0, 0.295)
    const wrist = group(elbow, 0, 0, 0.3)
    oval(arm, greenBody, 0, 0, 0.14, 0.167, 0.172, 0.277)
    oval(elbow, mint, 0, 0, 0.13, 0.153, 0.154, 0.29)
    mesh(wrist, handGeo, handSkin, 0, 0.016, 0.021)
    for (let j = -1; j <= 1; j++) {
      const z = 0.204 - 0.035 * abs(j)
      oval(wrist, mint, j * 0.135, 0.007, z, 0.098, 0.126, 0.12)
      oval(wrist, cream, j * 0.135, 0.021, z + 0.073, 0.061, 0.065, 0.076)
    }
    oval(wrist, greenBody, 0, -0.16, 0.08, 0.111, 0.043, 0.096)
    return { arm, elbow, wrist }
  })
  // Feet stay planted while the pelvis compresses. During flight each leg
  // folds at a different angle and the trailing foot catches up on landing.
  const legs = hatched
    ? [-1, 1].map((side) => {
        const thigh = group(root, side * 0.42, 0.57, -0.04)
        oval(thigh, greenBody, 0, 0, 0, 0.33, 0.43, 0.36)
        const foot = group(root, side * 0.43, 0.194, 0.12)
        oval(foot, mint, 0, 0.035, 0.085, 0.336, 0.226, 0.433)
        for (const toe of [-1, 0, 1]) {
          oval(foot, cream, 0.171 * toe, -0.036, 0.43 - abs(toe) * 0.055, 0.095, 0.09, 0.121)
        }
        return { side, thigh, foot }
      })
    : []
  const tail = group(bust, 0, -0.29, -0.37)
  if (hatched) {
    const fin = vinyl('#f49350')
    for (let i = 0; i < 7; i++) {
      const radius = 0.349 - i * 0.044
      const z = -0.16 * i,
        y = -0.055 * i + 0.014 * i * i
      oval(tail, greenBody, 0, y, z, radius, radius, radius + 0.087)
      if (i % 2 === 1) oval(tail, fin, 0, y + radius, z, 0.072, radius * 0.55, 0.123)
    }
  }
  function animate({
    t = 0,
    look = 0,
    tilt = 0,
    hop = 0,
    blink = 0,
    joy = 0,
    wave = 0,
    crouch = 0,
    dance = 0,
    pitch = 0,
  } = {}) {
    const lift = sat(hop),
      happy = sat(joy),
      raised = sat(wave)
    const breath = sin(2.57 * t)
    const eyeOpen = 1 - 0.95 * sat(blink)
    baby.position.y = hatched ? -0.19 * crouch + 0.08 * abs(dance) : 0.397 * lift
    baby.position.x = 0.135 * dance
    baby.rotation.z = -0.077 * dance
    tail.rotation.y = 0.29 * sin(t * 2.3) + 0.52 * dance
    tail.rotation.x = 0.21 * lift - 0.16 * crouch
    for (const { side, thigh, foot } of legs) {
      const step = max(0, -dance * side)
      thigh.position.y = 0.57 - 0.11 * crouch + 0.082 * lift + 0.1 * step
      thigh.position.z = -0.04 + 0.09 * crouch + 0.16 * lift * side
      foot.position.y = 0.194 + 0.18 * step + (0.186 + side * 0.058) * lift
      foot.position.z = 0.12 + side * 0.32 * lift + 0.12 * step
      foot.rotation.set((-0.59 * side + 0.11) * lift - 0.23 * step, side * 0.14, side * 0.12 * step)
    }
    bust.position.y = 1.06 + 0.018 * breath
    bust.scale.y = 1 + 0.033 * breath + 0.076 * lift
    face.position.y = 1.929 + 0.024 * breath + 0.041 * happy
    face.position.x = 0.055 * sin(look) - 0.036 * raised
    face.rotation.set(
      -0.129 - 0.189 * abs(sin(look)) - 0.041 * happy + 0.018 * sin(2 * t) + pitch,
      look,
      tilt + 0.02 * sin(t * 1.7),
      'YXZ',
    )
    crown.rotation.z = -0.097 - 0.14 * tilt - 0.062 * lift
    for (const eye of eyes) eye.scale.y = eyeOpen * (1 - 0.1 * happy)
    smile.scale.set(0.802 + 0.222 * happy, 0.71 + 0.32 * happy, 1)
    smile.position.y = -0.265 - 0.016 * happy
    hands.forEach(({ arm, elbow, wrist }, i) => {
      const s = i === 0 ? -1 : 1
      const w = i === 0 ? raised : 0
      const sway = sin(7.32 * t + 0.1)
      arm.position.y = 1.245 + 0.014 * breath + 0.035 * lift
      arm.position.x = s * (0.49 + 0.025 * w)
      arm.rotation.set(0.12 - 0.11 * lift - 0.195 * w, s * (0.085 + 0.08 * lift + 1.19 * w), 0, 'YXZ')
      elbow.rotation.set(-0.11 - 0.18 * lift - w * (0.775 + 0.137 * sway), 0.04 * s, 0, 'YXZ')
      wrist.rotation.set(0.16, 0, 0.06 * s)
      // Raise the little toes after the elbow. The palm faces the viewer.
      const parent = arm.quaternion.clone().multiply(elbow.quaternion)
      const target = new T.Quaternion().setFromEuler(
        new T.Euler(-1.28, 0.0, 0.22 + 0.26 * sin(t * 7.32 - 0.62), 'ZXY'),
      )
      wrist.quaternion.slerp(parent.invert().multiply(target), w)
      if (hatched) {
        arm.rotation.y += s * (0.37 + 0.88 * lift + 0.26 * abs(dance))
        arm.rotation.x += 0.39 + 0.33 * crouch - 0.92 * lift + 0.81 * dance * s
        elbow.rotation.x += 0.17 * crouch - 0.26 * abs(dance)
      }
    })
  }
  animate()
  return { root, animate }
}
