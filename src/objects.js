import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// A material describes how a surface reacts to light.
// Higher roughness = more matte.
const materials = {
  platform: new THREE.MeshStandardMaterial({ color: '#d8d3cb', roughness: 0.9 }),
  chalk: new THREE.MeshStandardMaterial({ color: '#f3f0ea', roughness: 0.75 }),
  clay: new THREE.MeshStandardMaterial({ color: '#c47a5a', roughness: 0.7 }),
  sage: new THREE.MeshStandardMaterial({ color: '#8f9d8a', roughness: 0.7 }),
  graphite: new THREE.MeshStandardMaterial({ color: '#45464a', roughness: 0.5, metalness: 0.2 }),
}

// size is [width, height, depth]. position is [x, z] on the platform.
const blocks = [
  { size: [1.6, 3.2, 1.6], position: [-1.8, -1.6], material: materials.chalk },
  { size: [1.4, 1.4, 1.4], position: [0, -1.9], material: materials.sage },
  { size: [3.0, 0.5, 1.4], position: [1.2, 0.2], material: materials.chalk },
  { size: [0.9, 0.9, 0.9], position: [-2.0, 0.6], material: materials.clay },
  { size: [0.7, 2.0, 0.7], position: [2.5, -1.7], material: materials.graphite },
  { size: [1.2, 1.2, 1.2], position: [-0.6, 2.0], material: materials.chalk, turn: Math.PI / 7 },
  { size: [0.6, 0.6, 0.6], position: [1.9, 2.2], material: materials.graphite },
  // "y" lifts a block so it can sit on top of another one
  { size: [0.8, 0.8, 0.8], position: [0.6, 0.2], y: 0.5, material: materials.clay },
]

// A mesh is a shape (geometry) combined with a material.
function createBox([width, height, depth], material) {
  const geometry = new RoundedBoxGeometry(width, height, depth, 4, 0.05)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

export function createObjects() {
  const group = new THREE.Group()

  // The platform's top surface is at y = 0
  const platform = createBox([7.5, 0.6, 7.5], materials.platform)
  platform.position.y = -0.3
  group.add(platform)

  for (const { size, position, material, y = 0, turn = 0 } of blocks) {
    const block = createBox(size, material)
    // A box is positioned by its centre, so raise it by half its height
    block.position.set(position[0], y + size[1] / 2, position[1])
    block.rotation.y = turn
    group.add(block)
  }

  return group
}
