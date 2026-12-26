<template>
  <div class="glb-map-background">
    <div ref="canvasHost" class="glb-map-canvas"></div>
    <div v-if="message" class="glb-map-message">{{ message }}</div>
  </div>
</template>

<script>
import { markRaw, toRaw } from 'vue'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { configureGlbScene, disposeGlbObject } from '../utils/threeViewerStyle'

export default {
  props: { src: { type: String, required: true }, map: { type: Object, default: null } },
  data() { return { viewer: null, message: '', sequence: 0 } },
  mounted() {
    try {
      const scene = new THREE.Scene()
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 10000)
      const renderer = new THREE.WebGLRenderer({ antialias: true })
      configureGlbScene(scene, renderer)
      this.$refs.canvasHost.appendChild(renderer.domElement)
      const root = new THREE.Group()
      scene.add(root)
      this.viewer = markRaw({ scene, camera, renderer, root, map: null, listener: null, bounds: null })
      this.bindMap()
      this.load()
    } catch (error) {
      this.message = this.$t('glbUi.render')
      console.error(error)
    }
  },
  watch: {
    map() { this.bindMap() },
    src() { this.load() },
  },
  beforeUnmount() {
    this.sequence++
    const v = this.viewer
    if (!v) return
    if (v.map && v.listener) v.map.un('postrender', v.listener)
    disposeGlbObject(v.root)
    v.renderer.dispose()
  },
  methods: {
    bindMap() {
      const v = this.viewer
      if (!v) return
      if (v.map && v.listener) v.map.un('postrender', v.listener)
      v.map = this.map ? toRaw(this.map) : null
      v.listener = () => this.renderMap()
      if (v.map) { v.map.on('postrender', v.listener); v.map.render() }
    },
    load() {
      const v = this.viewer
      if (!v) return
      const sequence = ++this.sequence
      disposeGlbObject(v.root)
      v.root.clear()
      v.root.rotation.set(0, 0, 0)
      v.bounds = null
      this.message = this.$t('glbUi.loading')
      new GLTFLoader().load(this.src, gltf => {
        if (sequence !== this.sequence) { disposeGlbObject(gltf.scene); return }
        const raw = new THREE.Box3().setFromObject(gltf.scene)
        if (raw.isEmpty()) { disposeGlbObject(gltf.scene); this.message = this.$t('glbUi.empty'); return }
        const size = raw.getSize(new THREE.Vector3())
        if (size.z < size.y) v.root.rotation.x = -Math.PI / 2
        v.root.add(gltf.scene)
        v.root.updateMatrixWorld(true)
        v.bounds = new THREE.Box3().setFromObject(v.root)
        this.message = ''
        v.map?.render()
      }, undefined, () => {
        if (sequence === this.sequence) this.message = this.$t('glbUi.loadError')
      })
    },
    renderMap() {
      const v = this.viewer
      if (!v?.bounds || !v.map) return
      const size = v.map.getSize()
      const view = v.map.getView()
      const center = view.getCenter(), resolution = view.getResolution()
      if (!size?.[0] || !size[1] || !center || !resolution) return
      const [width, height] = size
      const halfW = width * resolution / 2, halfH = height * resolution / 2
      const camera = v.camera
      camera.left = -halfW; camera.right = halfW
      camera.top = halfH; camera.bottom = -halfH
      const distance = Math.max(v.bounds.max.y - v.bounds.min.y, 1) * 2 + 10
      camera.position.set(center[0], v.bounds.max.y + distance, -center[1])
      const rotation = view.getRotation() || 0
      camera.up.set(-Math.sin(rotation), 0, -Math.cos(rotation))
      camera.near = 0.01
      camera.far = distance + v.bounds.max.y - v.bounds.min.y + 100
      camera.lookAt(center[0], v.bounds.min.y, -center[1])
      camera.updateProjectionMatrix()
      const canvas = v.renderer.domElement
      if (canvas.clientWidth !== width || canvas.clientHeight !== height) v.renderer.setSize(width, height)
      v.renderer.render(v.scene, camera)
    },
  },
}
</script>

<style scoped>
.glb-map-background, .glb-map-canvas { position: absolute; inset: 0; }
.glb-map-background { z-index: 0; pointer-events: none; background: #eaf0f6; }
.glb-map-message { position: absolute; top: 45%; width: 100%; text-align: center; color: #40566c; }
</style>
