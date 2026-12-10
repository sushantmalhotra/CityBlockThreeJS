// Pools of light on the ground. Much cheaper than real lamps.
import * as THREE from 'three'
import { canvasTexture } from './textures.js'

const spot = canvasTexture((ctx, size) => {
  const half = size / 2
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half)
  gradient.addColorStop(0, 'white')
  gradient.addColorStop(0.4, '#666')
  gradient.addColorStop(1, 'black')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
}, { size: 128 })

const material = new THREE.MeshBasicMaterial({
  map: spot,
  color: '#ffc670',
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
})
const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
const pools = []

export function pool(x, y, z, width, length = width) {
  const mesh = new THREE.Mesh(flat, material)
  mesh.position.set(x, y, z)
  mesh.scale.set(width, 1, length)
  pools.push(mesh)
  return mesh
}

export function setPools(strength) {
  material.opacity = strength * 0.5
  for (const mesh of pools) mesh.visible = strength > 0.02
}
