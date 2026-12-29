import type { Page } from '@playwright/test'

// A camera session without a camera: a table one meter ahead, 60 cm below the phone. Three.js
// draws the real scene into the page, so the placement and the taps run the same code.
export async function fakeRoom(page: Page) {
  await page.addInitScript(() => {
    const room = { table: true, seen: true, asked: 0, ended: 0, scanning: 0 }
    Object.defineProperty(window, 'room', { value: room })
    Reflect.deleteProperty(window, 'XRWebGLBinding')
    WebGL2RenderingContext.prototype.makeXRCompatible = async () => {}
    const at = (x: number, y: number, z: number, m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]) => ({
      position: { x, y, z, w: 1 },
      orientation: { x: 0, y: 0, z: 0, w: 1 },
      matrix: new Float32Array([...m, x, y, z, 1]),
    })
    class Layer {
      framebuffer = null
      framebufferWidth = innerWidth
      framebufferHeight = innerHeight
      getViewport = () => ({ x: 0, y: 0, width: innerWidth, height: innerHeight })
    }
    Object.defineProperty(window, 'XRWebGLLayer', { value: Layer })
    // Tilted 31 degrees down, the phone looks straight at the table.
    const [c, s] = [Math.cos(0.54), Math.sin(0.54)]
    const eye = at(0, 0, 0, [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0])
    const f = 1 / Math.tan(0.5)
    const lens = new Float32Array([f, 0, 0, 0, 0, f, 0, 0, 0, 0, -1, -1, 0, 0, -0.02, 0])
    const frame = {
      getViewerPose: () =>
        room.seen
          ? { transform: eye, views: [{ eye: 'none', projectionMatrix: lens, transform: eye }] }
          : null,
      getHitTestResults: () => (room.table ? [{ getPose: () => ({ transform: at(0, -0.6, -1) }) }] : []),
      getPose: (space: { ray?: unknown }) => ({ transform: space.ray ?? eye }),
    }
    class Session extends EventTarget {
      renderState: Record<string, unknown> = {}
      inputSources = []
      enabledFeatures = ['hit-test', 'dom-overlay']
      environmentBlendMode = 'alpha-blend'
      visibilityState = 'visible'
      updateRenderState(state: object) {
        Object.assign(this.renderState, state)
      }
      requestReferenceSpace = async () => ({})
      requestHitTestSource = async () => ({ cancel() {} })
      requestAnimationFrame = (draw: (time: number, frame: unknown) => void) =>
        window.setTimeout(() => draw(performance.now(), frame), 16)
      cancelAnimationFrame = (id: number) => window.clearTimeout(id)
      async end() {
        room.ended++
        this.dispatchEvent(new Event('end'))
      }
    }
    Object.defineProperty(navigator, 'xr', {
      value: {
        isSessionSupported: async (mode: string) => mode === 'immersive-ar',
        requestSession: async () => {
          room.asked++
          const session = new Session()
          Object.assign(room, { session, frame })
          return session
        },
      },
    })
  })
}
