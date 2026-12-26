import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Produce a north-up orthographic map in the same X/-Z coordinates used by placement.
export async function glbMapImage(url) {
  const gltf = await new GLTFLoader().loadAsync(url)
  const box = new THREE.Box3().setFromObject(gltf.scene)
  if (box.isEmpty()) throw new Error('Empty GLB')
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const w = Math.max(size.x, 0.001), h = Math.max(size.z, 0.001)
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  try {
    const max = Math.min(renderer.capabilities.maxTextureSize, 8192)
    const ratio = max / Math.max(w, h)
    renderer.setSize(Math.max(1, Math.round(w * ratio)), Math.max(1, Math.round(h * ratio)))
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xeaf0f6)
    scene.add(gltf.scene, new THREE.HemisphereLight(0xffffff, 0x77869a, 1.4))
    const light = new THREE.DirectionalLight(0xffffff, 1.5)
    light.position.set(8, 14, 9)
    scene.add(light)
    const distance = Math.max(size.y, 1) * 2 + 10
    const camera = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.01, distance + size.y + 100)
    camera.position.set(center.x, box.max.y + distance, center.z)
    camera.up.set(0, 0, -1)
    camera.lookAt(center)
    renderer.render(scene, camera)
    return renderer.domElement.toDataURL('image/png')
  } finally {
    renderer.dispose()
    gltf.scene.traverse(o => {
      o.geometry?.dispose()
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose())
    })
  }
}
