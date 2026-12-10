import * as THREE from 'three'

export function createLights() {
  const group = new THREE.Group()

  // Soft fill from all around: sky colour from above, ground colour from below
  group.add(new THREE.HemisphereLight('#ffffff', '#b8b0a4', 1.8))

  // Main "studio" light, and the only one that casts shadows
  const sun = new THREE.DirectionalLight('#fff4e6', 2.2)
  sun.position.set(4, 10, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048) // shadow sharpness
  sun.shadow.radius = 6 // shadow softness
  sun.shadow.normalBias = 0.02 // prevents striped shadow artefacts

  // The area that receives shadows. It must cover the whole platform.
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 })

  group.add(sun)
  return group
}
