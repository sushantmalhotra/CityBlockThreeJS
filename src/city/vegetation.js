import * as THREE from 'three'
import { box, cylinder, rod, toWorld } from './builder.js'
import { random, between } from './random.js'

// Leaves are "instanced": one shape, drawn thousands of times cheaply
const leaves = []
const greens = ['#4f6b32', '#617f3a', '#738f43', '#45602f', '#86984a']

function foliage(x, y, z, radius, count, size) {
  for (let i = 0; i < count; i++) {
    const direction = new THREE.Vector3()
    const theta = random() * Math.PI * 2
    const up = between(-1, 1)
    direction.set(Math.cos(theta) * Math.sqrt(1 - up * up), up, Math.sin(theta) * Math.sqrt(1 - up * up))
    direction.multiplyScalar(radius * (0.55 + random() * 0.45))
    const point = toWorld(new THREE.Vector3(x + direction.x, y + direction.y * 0.85, z + direction.z))
    leaves.push({ x: point.x, y: point.y, z: point.z, size: size * between(0.7, 1.3) })
  }
}

export function tree(x, y, z, scale = 1) {
  const material = bark
  cylinder(material, 0.1 * scale, 0.2 * scale, 2.6 * scale, x, y + 1.3 * scale, z)
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + random()
    const end = [x + Math.cos(angle) * scale, y + between(3.3, 4.2) * scale, z + Math.sin(angle) * scale]
    rod(material, [x, y + 2.2 * scale, z], end, 0.06 * scale)
    foliage(...end, 0.85 * scale, 150, 0.17 * scale)
  }
  foliage(x, y + 4.2 * scale, z, 1.2 * scale, 260, 0.18 * scale)
}

export function shrub(x, y, z, r = 0.45) {
  foliage(x, y + r * 0.6, z, r, 90, r * 0.28)
}

export function planter(x, y, z, length = 1.4) {
  box(M.terracotta, length, 0.35, 0.4, x, y + 0.18, z, 0.04)
  box(M.soil, length - 0.1, 0.05, 0.3, x, y + 0.36, z)
  for (let i = -length / 2 + 0.2; i < length / 2; i += 0.3) shrub(x + i, y + 0.34, z, 0.2)
}

let M, bark
export function useMaterials(materials) {
  M = materials
  bark = materials.bark
}

export function buildLeaves() {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.8, flatShading: true })
  const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), material, leaves.length)
  const dummy = new THREE.Object3D()
  leaves.forEach((leaf, i) => {
    dummy.position.set(leaf.x, leaf.y, leaf.z)
    dummy.rotation.set(random() * 3, random() * 3, random() * 3)
    dummy.scale.set(leaf.size, leaf.size * 0.35, leaf.size * 0.75)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
    mesh.setColorAt(i, new THREE.Color(greens[Math.floor(random() * greens.length)]))
  })
  mesh.castShadow = true
  mesh.receiveShadow = true
  leaves.length = 0
  return mesh
}
