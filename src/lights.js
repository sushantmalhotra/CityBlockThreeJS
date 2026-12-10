import * as THREE from 'three'

export function createLights(shadowSize) {
  const group = new THREE.Group()

  // Cool light from the sky, warm light bounced up from the ground
  group.add(new THREE.HemisphereLight('#cfe0ff', '#8a7660', 0.8))

  // Late-afternoon sun: the only light that casts shadows
  const sun = new THREE.DirectionalLight('#ffe2bd', 3)
  sun.position.set(18, 40, 30)
  sun.castShadow = true
  sun.shadow.mapSize.set(shadowSize, shadowSize)
  sun.shadow.radius = 3
  sun.shadow.bias = -0.0002
  sun.shadow.normalBias = 0.03
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 5, far: 100 })

  group.add(sun)
  return group
}
