// Collects every small part, then merges parts that share a material into
// one mesh. Thousands of details become only a few dozen draw calls.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const parts = new Map()
const stack = [new THREE.Matrix4()]
const UP = new THREE.Vector3(0, 1, 0)

// Everything added inside "draw" is moved to (x, y, z) and turned by "angle"
export function at(x, y, z, angle, draw) {
  const matrix = new THREE.Matrix4().makeRotationY(angle).setPosition(x, y, z)
  stack.push(stack.at(-1).clone().multiply(matrix))
  draw()
  stack.pop()
}

// Converts a point inside at() into its position in the city
export const toWorld = (point) => point.applyMatrix4(stack.at(-1))

export function add(material, geometry) {
  const copy = geometry.index ? geometry.toNonIndexed() : geometry.clone()
  copy.applyMatrix4(stack.at(-1))
  if (!parts.has(material)) parts.set(material, [])
  parts.get(material).push(copy)
}

export function box(material, w, h, d, x, y, z, radius = 0) {
  const geometry = radius
    ? new RoundedBoxGeometry(w, h, d, 2, radius)
    : new THREE.BoxGeometry(w, h, d)
  add(material, geometry.translate(x, y, z))
}

export function cylinder(material, top, bottom, height, x, y, z, sides = 10) {
  add(material, new THREE.CylinderGeometry(top, bottom, height, sides).translate(x, y, z))
}

export function sphere(material, r, x, y, z) {
  add(material, new THREE.SphereGeometry(r, 10, 8).translate(x, y, z))
}

// A round bar from point a to point b
export function rod(material, a, b, r) {
  const from = new THREE.Vector3(...a)
  const to = new THREE.Vector3(...b)
  const direction = to.clone().sub(from)
  const geometry = new THREE.CylinderGeometry(r, r, direction.length(), 6)
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, direction.normalize()))
  geometry.translate(...from.add(to).multiplyScalar(0.5).toArray())
  add(material, geometry)
}

// Map textures by real-world size, so bricks are the same size everywhere
function worldUVs(geometry, tile) {
  const position = geometry.attributes.position
  const normal = geometry.attributes.normal
  const uv = geometry.attributes.uv
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)]
    const [nx, ny, nz] = [normal.getX(i), normal.getY(i), normal.getZ(i)].map(Math.abs)
    if (ny >= nx && ny >= nz) uv.setXY(i, x / tile, z / tile)
    else if (nx >= nz) uv.setXY(i, z / tile, y / tile)
    else uv.setXY(i, x / tile, y / tile)
  }
}

export function build() {
  const group = new THREE.Group()
  for (const [material, geometries] of parts) {
    const merged = mergeGeometries(geometries)
    if (material.map && material.userData.tile) worldUVs(merged, material.userData.tile)
    const mesh = new THREE.Mesh(merged, material)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
    geometries.forEach((g) => g.dispose())
  }
  parts.clear()
  return group
}
