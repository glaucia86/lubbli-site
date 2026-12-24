import * as T from 'three'

// Both scenes share materials and geometry between meshes. The eggshell and
// contact shadows also use canvas textures, which outlive material.dispose().
export function disposeScene(scene: T.Scene, renderer: T.WebGLRenderer) {
  renderer.setAnimationLoop(null)
  const resources = new Set<T.BufferGeometry | T.Material | T.Texture>()
  scene.traverse((node) => {
    if (!(node instanceof T.Mesh || node instanceof T.Sprite)) return
    resources.add(node.geometry)
    const materials: T.Material[] = Array.isArray(node.material) ? node.material : [node.material]
    for (const material of materials) {
      resources.add(material)
      if ('map' in material && material.map instanceof T.Texture) resources.add(material.map)
    }
  })
  for (const resource of resources) resource.dispose()
  scene.clear()
  renderer.dispose()
}
