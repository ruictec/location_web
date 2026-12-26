<template>
  <div class="indoor-glb-viewer">
    <div ref="canvasHost" class="glb-canvas"></div>
    <div ref="labels" class="glb-labels"></div>
    <div v-if="message" class="glb-message">{{ message }}</div>
    <button class="reset-view" type="button" @click="resetView">{{ $t('glbUi.resetView') }}</button>
  </div>
</template>

<script>
import { markRaw } from 'vue'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { configureGlbScene, disposeGlbObject } from '../utils/threeViewerStyle'
import { indoorDeviceIcon } from '../utils/indoorDeviceIcon'

export default {
  props: {
    src: { type: String, required: true },
    getFeatures: { type: Function, required: true },
    getFences: { type: Function, required: true },
    sos: { type: Boolean, default: false },
  },
  emits: ['pick'],
  data() { return { viewer: null, message: '', loadSequence: 0 } },
  mounted() {
    try {
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100000)
      const renderer = new THREE.WebGLRenderer({ antialias: true })
      configureGlbScene(scene, renderer)
      this.$refs.canvasHost.appendChild(renderer.domElement)
      const controls = new OrbitControls(camera, renderer.domElement)
      controls.enableDamping = true
      controls.dampingFactor = 0.08
      const root = new THREE.Group()
      const fences = new THREE.Group()
      scene.add(root, fences)
      const v = { scene, camera, renderer, controls, root, fences, labels: new Map(), frame: 0, fenceKey: '' }
      this.viewer = markRaw(v)
      v.observer = new ResizeObserver(() => this.resize())
      v.observer.observe(this.$refs.canvasHost)
      this.resize()
      this.load()
      this.renderFrame()
    } catch (error) {
      this.message = this.$t('glbUi.webgl')
      console.error(error)
    }
  },
  watch: { src() { this.load() } },
  beforeUnmount() {
    this.loadSequence++
    const v = this.viewer
    if (!v) return
    cancelAnimationFrame(v.frame)
    v.observer?.disconnect()
    v.controls.dispose()
    disposeGlbObject(v.root)
    disposeGlbObject(v.fences)
    v.renderer.dispose()
  },
  methods: {
    resize() {
      const v = this.viewer, host = this.$refs.canvasHost
      if (!v || !host?.clientWidth || !host.clientHeight) return
      v.renderer.setSize(host.clientWidth, host.clientHeight)
      v.camera.aspect = host.clientWidth / host.clientHeight
      v.camera.updateProjectionMatrix()
    },
    load() {
      const v = this.viewer
      if (!v) return
      const sequence = ++this.loadSequence
      disposeGlbObject(v.root)
      v.root.clear()
      v.bounds = null
      v.fenceKey = ''
      this.message = this.$t('glbUi.loading')
      new GLTFLoader().load(this.src, gltf => {
        if (sequence !== this.loadSequence) { disposeGlbObject(gltf.scene); return }
        const raw = new THREE.Box3().setFromObject(gltf.scene)
        if (raw.isEmpty()) { disposeGlbObject(gltf.scene); this.message = this.$t('glbUi.empty'); return }
        const size = raw.getSize(new THREE.Vector3())
        v.zUp = size.z < size.y
        v.root.add(gltf.scene)
        if (v.zUp) v.root.rotation.x = -Math.PI / 2
        v.root.updateMatrixWorld(true)
        const box = new THREE.Box3().setFromObject(v.root)
        const center = box.getCenter(new THREE.Vector3())
        v.root.position.set(-center.x, -box.min.y, -center.z)
        v.root.updateMatrixWorld(true)
        v.bounds = new THREE.Box3().setFromObject(v.root)
        gltf.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
        this.resetView()
        this.message = ''
      }, undefined, () => {
        if (sequence === this.loadSequence) this.message = this.$t('glbUi.loadError')
      })
    },
    resetView() {
      const v = this.viewer
      if (!v?.bounds) return
      const size = v.bounds.getSize(new THREE.Vector3())
      const longest = Math.max(size.x, size.y, size.z, 1)
      const center = v.bounds.getCenter(new THREE.Vector3())
      // Fit both the horizontal and vertical field of view.
      const distance = longest / (2 * Math.tan(THREE.MathUtils.degToRad(v.camera.fov / 2))) * Math.max(1, 1 / v.camera.aspect) * 1.15
      v.camera.up.set(0, 0, -1)
      v.controls.target.copy(center)
      v.camera.position.copy(center).add(new THREE.Vector3(distance * 0.025, distance, distance * 0.18))
      v.controls.minDistance = 0.1
      v.controls.maxDistance = longest * 25
      v.camera.far = longest * 50 + 100
      v.camera.updateProjectionMatrix()
      v.controls.update()
    },
    // Placement coordinates are planar X/Y in the original model, in metres.
    toWorld(x, y) {
      const v = this.viewer
      const point = v.zUp
        ? new THREE.Vector3(x, y, 0)
        : new THREE.Vector3(x, 0, -y)
      v.root.localToWorld(point)
      point.y = v.bounds.min.y + Math.max(v.bounds.getSize(new THREE.Vector3()).y * 0.015, 0.03)
      return point
    },
    updateFences() {
      const v = this.viewer
      const geometries = this.getFences()
      const key = JSON.stringify(geometries)
      if (key === v.fenceKey) return
      v.fenceKey = key
      disposeGlbObject(v.fences)
      v.fences.clear()
      geometries.forEach(({ ring, color, opacity }) => {
        const points = ring.map(([x, y]) => this.toWorld(Number(x), Number(y)))
        if (points.length < 3 || points.some(p => !Number.isFinite(p.x) || !Number.isFinite(p.z))) return
        const shape = new THREE.Shape(points.map(p => new THREE.Vector2(p.x, p.z)))
        const geometry = new THREE.ShapeGeometry(shape)
        geometry.rotateX(Math.PI / 2)
        geometry.translate(0, points[0].y, 0)
        const fill = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
          color, transparent: true, opacity: Number.isFinite(opacity) ? opacity : 0.3,
          side: THREE.DoubleSide, depthTest: false, depthWrite: false,
        }))
        fill.renderOrder = 10
        v.fences.add(fill)
        const outline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),
          new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true }))
        outline.renderOrder = 11
        v.fences.add(outline)
      })
    },
    updateLabels() {
      const v = this.viewer, host = this.$refs.labels
      const width = host.clientWidth, height = host.clientHeight
      const seen = new Set()
      for (const feature of this.getFeatures()) {
        const props = feature.getProperties()
        const coord = feature.getGeometry()?.getCoordinates()
        if (!props.deveui || !coord || !coord.every(Number.isFinite)) continue
        const id = String(props.deveui)
        seen.add(id)
        let label = v.labels.get(id)
        if (!label) {
          const button = document.createElement('button')
          button.type = 'button'
          button.className = 'glb-device-label'
          const icon = document.createElement('img')
          const text = document.createElement('span')
          button.append(icon, text)
          label = { button, icon, text, feature }
          button.addEventListener('click', event => { event.stopPropagation(); this.$emit('pick', label.feature) })
          host.appendChild(button)
          v.labels.set(id, label)
        }
        label.feature = feature
        const type = Number(props.devtype) === 4 ? 'tbox' : Number(props.devtype) === 3 ? 'asset' : 'person'
        const iconName = indoorDeviceIcon(type, props, this.sos)
        if (label.icon.dataset.name !== iconName) {
          label.icon.dataset.name = iconName
          label.icon.src = import.meta.env.BASE_URL + 'static/' + iconName
        }
        const name = props.username || props.deveui
        if (label.text.textContent !== name) label.text.textContent = name
        const p = this.toWorld(coord[0], coord[1]).project(v.camera)
        const visible = p.z >= -1 && p.z <= 1 && Math.abs(p.x) <= 1.1 && Math.abs(p.y) <= 1.1
        label.button.style.display = visible ? '' : 'none'
        if (visible) {
          label.button.style.left = (p.x + 1) * width / 2 + 'px'
          label.button.style.top = (1 - p.y) * height / 2 + 'px'
        }
      }
      for (const [id, label] of v.labels) {
        if (!seen.has(id)) { label.button.remove(); v.labels.delete(id) }
      }
    },
    renderFrame() {
      const v = this.viewer
      if (!v) return
      v.controls.update()
      v.camera.updateMatrixWorld()
      if (v.bounds) { this.updateFences(); this.updateLabels() }
      v.renderer.render(v.scene, v.camera)
      v.frame = requestAnimationFrame(this.renderFrame)
    },
  },
}
</script>

<style scoped>
.indoor-glb-viewer { position: absolute; inset: 0; z-index: 5; overflow: hidden; background: #eaf0f6; }
.glb-canvas, .glb-labels { position: absolute; inset: 0; }
.glb-labels { pointer-events: none; }
.glb-labels :deep(.glb-device-label) { position: absolute; pointer-events: auto; transform: translate(-50%, -24px); display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 0; border: 0; color: blue; background: transparent; white-space: nowrap; cursor: pointer; font: 14px sans-serif; }
.glb-labels :deep(.glb-device-label img) { width: 20px; height: 24px; object-fit: contain; }
.glb-message { position: absolute; top: 45%; width: 100%; text-align: center; pointer-events: none; color: #40566c; }
.reset-view { position: absolute; bottom: 12px; right: 12px; border: 1px solid #d3dce7; background: white; padding: 6px 12px; border-radius: 4px; cursor: pointer; }
</style>
