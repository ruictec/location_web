import * as THREE from 'three'

// Shared by the indoor and outdoor GLB viewers.
export function configureGlbScene(scene, renderer) {
  scene.background = new THREE.Color(0xeaf0f6)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.9
  renderer.shadowMap.enabled = true
  scene.add(new THREE.HemisphereLight(0xffffff, 0x77869a, 0.85))
  const key = new THREE.DirectionalLight(0xffffff, 1.5)
  key.position.set(8, 14, 9)
  key.castShadow = true
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xffffff, 0.35)
  fill.position.set(-8, 6, -5)
  scene.add(fill)
}

export function disposeGlbObject(root) {
  const geometries = new Set(), materials = new Set(), textures = new Set()
  root?.traverse(object => {
    if (object.geometry) geometries.add(object.geometry)
    if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => {
      materials.add(material)
      Object.values(material).forEach(value => { if (value?.isTexture) textures.add(value) })
    })
  })
  geometries.forEach(item => item.dispose())
  materials.forEach(item => item.dispose())
  textures.forEach(item => item.dispose())
}
