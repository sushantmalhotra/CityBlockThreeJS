// Loads the GLB models in src/assets/models and puts copies into the city.
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { toWorld } from './builder.js'

// Lines starting with "!" leave out models that are no longer used
const files = import.meta.glob(
  ['../assets/models/**/*.glb', '!../assets/models/{walking,woman,man-in}-*.glb'],
  { query: '?url', import: 'default', eager: true },
)

// The downloaded models are all about 2 units big, so give each its real
// size in metres: cars are measured by length, people and trees by height.
const sizes = {
  'blue-sedan-car': { length: 4.6 },
  'beige-sedan-car': { length: 4.6 },
  'black-crossover-suv': { length: 4.5 },
  'blue-hatchback-car': { length: 4.1 },
  'compact-cargo-van': { length: 4.7 },
  'linden-tree': { height: 4.6 },
  'man-drinking-coffee': { height: 1.77 },
  // Animated people
  'people/female-adult-01': { height: 1.7 },
  'people/female-adult-02': { height: 1.68 },
  'people/female-adult-04': { height: 1.72 },
  'people/male-adult-02': { height: 1.8 },
  'people/male-adult-03': { height: 1.78 },
  'people/male-adult-04': { height: 1.8 },
}

const placements = []

// Models face +z. "angle" turns them around the vertical axis.
export function place(name, x, y, z, angle = 0, scale = 1) {
  const position = toWorld(new THREE.Vector3(x, y, z))
  // An empty holder now; the model is put inside once it has loaded
  const holder = new THREE.Group()
  holder.position.copy(position)
  holder.rotation.y = angle
  holder.scale.setScalar(scale)
  placements.push({ name, holder })
  return holder
}

// Resize a model and stand it on the ground, centred
function prepare(scene, { length, height }) {
  const bounds = new THREE.Box3().setFromObject(scene)
  const size = bounds.getSize(new THREE.Vector3())
  const centre = bounds.getCenter(new THREE.Vector3())
  const scale = height ? height / size.y : length / size.z
  scene.position.set(-centre.x, -bounds.min.y, -centre.z).multiplyScalar(scale)
  scene.scale.setScalar(scale)
  scene.traverse((child) => {
    if (child.isMesh) child.castShadow = child.receiveShadow = true
  })
  return scene
}

export async function loadModels(parent) {
  const loader = new GLTFLoader()
  const wanted = placements.splice(0)
  const names = [...new Set(wanted.map((item) => item.name))]
  wanted.forEach((item) => parent.add(item.holder))

  await Promise.all(
    names.map(async (name) => {
      const gltf = await loader.loadAsync(files[`../assets/models/${name}.glb`])
      const model = prepare(gltf.scene, sizes[name])
      for (const item of wanted.filter((other) => other.name === name)) {
        const copy = clone(model) // copies share geometry and textures
        item.holder.add(copy)
        if (gltf.animations.length) {
          // The mixer plays this copy's walk cycle
          copy.traverse((child) => (child.frustumCulled = false))
          item.holder.userData.mixer = new THREE.AnimationMixer(copy)
          item.holder.userData.mixer.clipAction(gltf.animations[0]).play()
        }
      }
    }),
  )
}
