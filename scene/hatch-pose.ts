const { sin, PI, max, min, exp } = Math

// 0 waits, 1 cracks, 2 peeks and 3 hatches. Each stage settles after its duration.
export type HatchStage = 0 | 1 | 2 | 3
export const hatchTime = [4200, 900, 1100, 2900] as const

const clamp = (n: number) => min(1, max(0, n))
const smooth = (n: number) => n * n * (3 - 2 * n)
export const ramp = (x: number, a: number, b: number) => smooth(clamp((x - a) / (b - a)))
export const hump = (x: number, a: number, b: number) => (b > a ? sin(PI * clamp((x - a) / (b - a))) : 0)

// The whole choreography comes from the stage and the time since its tap, so a pause
// holds one pose and a still picture can show the end of any stage.
export function hatchPose(stage: HatchStage, ms: number) {
  const t = max(0, ms) / 1000
  const settled = (from: number) => (stage > from ? 1 : 0)
  const idle = stage === 0 ? sin(t * 17) * (hump(t, 0.5, 1.2) + hump(t, 2.7, 3.4)) : 0
  const crack = stage === 1 ? ramp(t, 0.12, 0.42) : settled(1)
  const rattle = stage === 1 ? sin(t * 46) * exp(-t * 4.2) : 0
  const peek = stage === 2 ? ramp(t, 0.08, 0.5) : settled(2)
  const burst = stage === 3 ? clamp((t - 0.2) / 1.05) : 0
  const leap = stage === 3 ? hump(t, 0.22, 1.25) : 0
  const squash = stage === 3 ? hump(t, 0, 0.24) + 0.7 * hump(t, 1.22, 1.5) : 0
  return {
    tilt: 0.07 * idle + 0.085 * rattle,
    crack,
    peek,
    burst,
    leap,
    squash,
    born: stage === 3 ? ramp(t, 0.22, 0.5) : 0,
    hat: stage === 3 ? ramp(t, 0.55, 1.5) : 0,
    wave: stage === 3 ? ramp(t, 1.45, 1.8) : 0,
    blink: stage === 2 ? hump(t, 0.62, 0.78) + hump(t, 0.88, 1.02) : 0,
    glow: max(stage === 1 ? crack : 0, stage === 2 ? 1 - 0.35 * peek : 0, hump(burst, 0, 0.55)),
    surprise: stage === 1 ? hump(t, 0.1, 0.9) : stage === 3 ? hump(t, 0.25, 1.4) : 0,
  }
}
