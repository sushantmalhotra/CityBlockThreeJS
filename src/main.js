import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createCity } from './city/index.js'
import { createLights } from './lights.js'
import { createDaylight } from './daylight.js'
import './style.css'

// Metres that must stay visible. Increase to zoom out.
const VIEW_HEIGHT = 53
const VIEW_WIDTH = 62
const isPhone = window.matchMedia('(pointer: coarse)').matches

// 1. Scene: the container for everything
const scene = new THREE.Scene()
scene.background = new THREE.Color('#dcd9d3')
const city = createCity()
const lights = createLights(isPhone ? 2048 : 4096)
scene.add(city, lights)
const daylight = createDaylight(scene, lights)

// 2. Camera: orthographic, so there is no perspective distortion.
// Equal x, y and z offsets from the target give the true isometric angle.
const target = new THREE.Vector3(0, 7, 0)
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 300)
camera.position.set(70, 70, 70).add(target)

// 3. Renderer: draws the scene onto a full-window canvas
const renderer = new THREE.WebGLRenderer()
renderer.shadowMap.enabled = true
renderer.toneMapping = THREE.NeutralToneMapping

// Surroundings for glass and metal to reflect
const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.45
document.body.appendChild(renderer.domElement)

// 4. Controls: drag to rotate, scroll to zoom, right-drag to pan
const controls = new OrbitControls(camera, renderer.domElement)
controls.target.copy(target)
controls.enableDamping = true
controls.autoRotate = true // turn slowly on its own
controls.autoRotateSpeed = 1.5 // 1.5 = one turn every 40 seconds; negative reverses
controls.minZoom = 0.5
controls.maxZoom = 5
controls.maxPolarAngle = Math.PI * 0.45 // stay above the ground
controls.update()

// 5. Post-processing: render, add ambient occlusion, then output to screen
const renderTarget = new THREE.WebGLRenderTarget(1, 1, {
  type: THREE.HalfFloatType,
  samples: 4, // anti-aliasing
})
const composer = new EffectComposer(renderer, renderTarget)
const aoPass = new GTAOPass(scene, camera)
aoPass.updateGtaoMaterial({ radius: 1.2, thickness: 2, scale: 1.3 })
composer.addPass(new RenderPass(scene, camera))
composer.addPass(aoPass)
composer.addPass(new OutputPass())

// 6. Resizing: keep the proportions correct for any window shape
function resize() {
  const width = window.innerWidth
  const height = window.innerHeight
  const aspect = width / height

  // On narrow screens, grow the height so the width still fits
  const viewHeight = Math.max(VIEW_HEIGHT, VIEW_WIDTH / aspect)
  camera.top = viewHeight / 2
  camera.bottom = -viewHeight / 2
  camera.right = (viewHeight * aspect) / 2
  camera.left = -camera.right
  camera.updateProjectionMatrix()

  const pixelRatio = Math.min(window.devicePixelRatio, isPhone ? 1.5 : 2)
  renderer.setPixelRatio(pixelRatio)
  renderer.setSize(width, height)
  composer.setPixelRatio(pixelRatio)
  composer.setSize(width, height)
}
window.addEventListener('resize', resize)
resize()

// 7. Animation loop: move things, then draw
const timer = new THREE.Timer()
timer.connect(document) // pause while the browser tab is hidden
renderer.setAnimationLoop((time) => {
  timer.update(time)
  // Using the elapsed time keeps speeds the same on every screen
  const seconds = timer.getDelta()
  city.userData.update(seconds)
  daylight(seconds, city)
  controls.update(seconds)
  composer.render()
})
