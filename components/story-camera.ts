import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react'
import type { Placement, placeOnTable } from '../scene/ar'
import type { StoryView } from '../scene/story'
import type { Thing } from '../scene/story-steps'

type State = Placement | 'idle' | 'starting' | 'lost' | 'error'
type Surface = Awaited<ReturnType<typeof placeOnTable>>
// The island stands about 41 cm wide, small enough for a kitchen table.
const size = { scale: 0.04, width: 2.5, depth: 1.72 }

// The camera borrows the story's own scene, so the turn, the name and the nest come along.
export function useTableCamera(
  view: RefObject<StoryView | undefined>,
  root: RefObject<HTMLElement | null>,
  onTap: (thing: Thing | undefined) => void,
) {
  const [state, setState] = useState<State>('idle')
  const session = useRef<XRSession | null>(null)
  const surface = useRef<Surface | null>(null)
  const mounted = useRef(false)
  const missing = useRef(0)
  // While the family looks for a place, the island is hidden and a tap means nothing to it.
  const tap = useEffectEvent((thing: Thing | undefined) => {
    if (state === 'placed') onTap(thing)
  })
  const exit = () => {
    session.current?.end().catch(() => {})
  }
  useEffect(() => {
    mounted.current = true
    window.addEventListener('pagehide', exit)
    return () => {
      mounted.current = false
      window.removeEventListener('pagehide', exit)
      exit()
    }
  }, [])

  async function start() {
    const scene = view.current
    if (!navigator.xr || !root.current || !scene || state === 'starting' || session.current) return
    setState('starting')
    let current: XRSession | undefined
    let failed = false
    function finish() {
      if (current && session.current !== current) return
      session.current = null
      surface.current?.dispose()
      surface.current = null
      if (!mounted.current) return
      scene!.setting('table')
      setState(failed ? 'error' : 'idle')
    }
    try {
      // Keep the browser gesture intact until the adult has answered the prompt.
      current = await navigator.xr.requestSession('immersive-ar', {
        requiredFeatures: ['hit-test', 'dom-overlay'],
        domOverlay: { root: root.current },
      })
      if (!mounted.current) return void current.end()
      session.current = current
      const room = current
      room.addEventListener('end', () => queueMicrotask(finish), { once: true })
      room.addEventListener('select', ({ frame, inputSource }) => {
        const space = scene.renderer.xr.getReferenceSpace()
        const ray = space && frame.getPose(inputSource.targetRaySpace, space)
        if (ray) tap(scene.pickRay(ray.transform.matrix))
      })
      scene.setting('camera')
      setState('scanning')
      const { placeOnTable } = await import('../scene/ar')
      const controls = await placeOnTable(room, scene, setState, size)
      if (session.current !== room) return controls.dispose()
      surface.current = controls
    } catch {
      failed = true
      if (current) await current.end().catch(() => {})
      finish()
    }
  }

  return {
    state,
    inRoom: state === 'scanning' || state === 'ready' || state === 'placed' || state === 'lost',
    start,
    exit,
    place: () => surface.current?.place(),
    reset: () => surface.current?.reset(),
    // The story waits while the phone can't tell where the table is.
    watch(frame: XRFrame, step: number) {
      const space = view.current?.renderer.xr.getReferenceSpace()
      if (!space || state === 'scanning' || state === 'ready') return
      missing.current = frame.getViewerPose(space) ? 0 : missing.current + step
      if (missing.current > 1200 && state === 'placed') setState('lost')
      else if (!missing.current && state === 'lost') setState('placed')
    },
  }
}
