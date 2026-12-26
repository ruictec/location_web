<template>
  <div class="glb-preview">
    <div ref="canvasHost" class="preview-canvas"></div>
    <span v-if="message" class="preview-message">{{ message }}</span>
  </div>
</template>

<script>
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export default {
  props: { src: { type: String, default: '' }, markers: { type: Array, default: () => [] } },
  emits: ['pick'],
  data() { return { message: '', viewer: null, sequence: 0 } },
  mounted() {
    const host = this.$refs.canvasHost
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xeaf0f6)
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100000)
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    host.appendChild(renderer.domElement)
    const controls = new OrbitControls(camera, renderer.domElement)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x77869a, 0.85))
    const light = new THREE.DirectionalLight(0xffffff, 1.5)
    light.position.set(8, 14, 9)
    scene.add(light)
    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    const viewer = { scene, camera, renderer, controls, observer, model: null, frame: 0 }
    viewer.pins = new THREE.Group()
    scene.add(viewer.pins)
    renderer.domElement.addEventListener('click', event => {
      if (!viewer.model) return
      const rect = renderer.domElement.getBoundingClientRect()
      const pointer = new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1)
      const ray = new THREE.Raycaster()
      ray.setFromCamera(pointer, camera)
      const hit = ray.intersectObject(viewer.model, true)[0]
      if (!hit) return
      const local = viewer.model.worldToLocal(hit.point.clone())
      this.$emit('pick', { x: local.x, y: -local.z })
    })
    this.viewer = Object.freeze({ ref: viewer })
    const render = () => {
      controls.update()
      renderer.render(scene, camera)
      viewer.frame = requestAnimationFrame(render)
    }
    resize()
    render()
    this.load()
  },
  watch: { src() { this.load() }, markers: { deep: true, handler() { this.drawMarkers() } } },
  beforeUnmount() {
    this.sequence++
    const v = this.viewer?.ref
    if (!v) return
    cancelAnimationFrame(v.frame)
    v.observer.disconnect()
    v.controls.dispose()
    this.disposeModel(v.model)
    this.disposeModel(v.pins)
    v.renderer.dispose()
  },
  methods: {
    drawMarkers() {
      const v = this.viewer?.ref
      if (!v) return
      this.disposeModel(v.pins)
      v.pins.clear()
      if (!v.model) return
      const box = new THREE.Box3().setFromObject(v.model)
      const size = box.getSize(new THREE.Vector3())
      const radius = Math.max(size.x, size.z, 1) * 0.004
      this.markers.forEach(item => {
        if (item.x == null || item.y == null) return
        const p = v.model.localToWorld(new THREE.Vector3(Number(item.x), 0, -Number(item.y)))
        p.y = box.max.y + radius
        const canvas = document.createElement('canvas')
        canvas.width = 256
        canvas.height = 80
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#174a9c'
        ctx.font = 'bold 22px sans-serif'
        ctx.textBaseline = 'middle'
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 4
        const name = String(item.name || '').slice(0, 9)
        ctx.strokeText(name, 62, 36)
        ctx.fillText(name, 62, 36)
        const texture = new THREE.CanvasTexture(canvas)
        const image = new Image()
        image.onload = () => {
          ctx.drawImage(image, 4, 8, 48, 56)
          texture.needsUpdate = true
        }
        image.src = `${import.meta.env.BASE_URL}static/${item.icon || 'beacon.png'}`
        const pin = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }))
        pin.center.set(0.1, 0.5)
        pin.scale.set(radius * 10, radius * 3.125, 1)
        pin.position.copy(p)
        v.pins.add(pin)
      })
    },
    disposeModel(model) {
      model?.traverse(o => {
        o.geometry?.dispose()
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.map?.dispose(); m.dispose() })
      })
    },
    load() {
      const v = this.viewer?.ref
      if (!v) return
      const sequence = ++this.sequence
      if (v.model) { v.scene.remove(v.model); this.disposeModel(v.model); v.model = null }
      if (!this.src) { this.message = '暂无模型'; return }
      this.message = this.$t('glbUi.loading')
      new GLTFLoader().load(this.src, gltf => {
        if (sequence !== this.sequence) { this.disposeModel(gltf.scene); return }
        const model = gltf.scene
        const box = new THREE.Box3().setFromObject(model)
        const size = box.getSize(new THREE.Vector3())
        const center = box.getCenter(new THREE.Vector3())
        model.position.sub(center)
        v.scene.add(model)
        v.model = model
        this.drawMarkers()
        const d = Math.max(size.x, size.y, size.z, 1)
        v.controls.target.set(0, 0, 0)
        v.camera.position.set(d * 0.05, d * 0.8, d * 0.45)
        v.camera.near = Math.max(d / 10000, 0.01)
        v.camera.far = d * 10
        v.camera.updateProjectionMatrix()
        v.controls.update()
        this.message = ''
      }, undefined, () => { if (sequence === this.sequence) this.message = this.$t('glbUi.previewError') })
    },
  },
}
</script>

<style scoped>
.glb-preview { position: relative; width: 100%; height: 340px; border: 1px solid #dce3eb; border-radius: 8px; overflow: hidden; }
.preview-canvas { width: 100%; height: 100%; }
.preview-message { position: absolute; top: 45%; left: 0; width: 100%; text-align: center; color: #607286; pointer-events: none; }
</style>
