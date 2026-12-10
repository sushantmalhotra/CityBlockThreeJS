import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { createObjects } from './objects.js'
import { createLights } from './lights.experiment-01.js'
import './style.css'

// How many world units must stay visible. Increase to zoom out.
const VIEW_SIZE = 12

// 1. Scene: the container for everything
const scene = new THREE.Scene()
scene.background = new THREE.Color('#e9e6e1')
scene.add(createObjects(), createLights())

// 2. Camera: orthographic, so there is no perspective distortion.
// Equal x, y and z offsets from the target give the true isometric angle.
const target = new THREE.Vector3(0, 0.6, 0)
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
camera.position.set(15, 15, 15).add(target)

// 3. Renderer: draws the scene onto a full-window canvas
const renderer = new THREE.WebGLRenderer()
renderer.shadowMap.enabled = true
renderer.toneMapping = THREE.NeutralToneMapping
document.body.appendChild(renderer.domElement)

// 4. Controls: drag to rotate, scroll to zoom, right-drag to pan
const controls = new OrbitControls(camera, renderer.domElement)
controls.target.copy(target)
controls.enableDamping = true
controls.minZoom = 0.5
controls.maxZoom = 3
controls.maxPolarAngle = Math.PI * 0.45 // stay above the ground
controls.update()

// 5. Post-processing: render, add ambient occlusion, then output to screen
const renderTarget = new THREE.WebGLRenderTarget(1, 1, {
  type: THREE.HalfFloatType,
  samples: 4, // anti-aliasing
})
const composer = new EffectComposer(renderer, renderTarget)
const aoPass = new GTAOPass(scene, camera)
aoPass.updateGtaoMaterial({ radius: 0.6, thickness: 1, scale: 1.2 })
composer.addPass(new RenderPass(scene, camera))
composer.addPass(aoPass)
composer.addPass(new OutputPass())

// 6. Resizing: keep the proportions correct for any window shape
function resize() {
  const width = window.innerWidth
  const height = window.innerHeight
  const aspect = width / height

  // On tall screens, grow the height so the width still fits
  const viewHeight = VIEW_SIZE / Math.min(aspect, 1)
  camera.top = viewHeight / 2
  camera.bottom = -viewHeight / 2
  camera.right = (viewHeight * aspect) / 2
  camera.left = -camera.right
  camera.updateProjectionMatrix()

  const pixelRatio = Math.min(window.devicePixelRatio, 2)
  renderer.setPixelRatio(pixelRatio)
  renderer.setSize(width, height)
  composer.setPixelRatio(pixelRatio)
  composer.setSize(width, height)
}
window.addEventListener('resize', resize)
resize()

// 7. Animation loop: runs once per screen refresh
renderer.setAnimationLoop(() => {
  controls.update() // needed for damping
  composer.render()
})
