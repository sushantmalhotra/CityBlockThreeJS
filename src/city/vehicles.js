import * as THREE from 'three'
import { at, add, box } from './builder.js'
import { M } from './materials.js'

// Draw a side view as points [length, height], then give it thickness
function profile(material, points, width, bevel = 0.1) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: width - bevel * 2,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
  })
  add(material, geometry.translate(0, 0, -width / 2 + bevel))
}

function wheels(front, back, halfWidth) {
  for (const x of [front, back]) {
    for (const side of [-1, 1]) {
      const z = side * halfWidth
      const disc = (r, w) => new THREE.CylinderGeometry(r, r, w, 20).rotateX(Math.PI / 2)
      add(M.rubber, disc(0.34, 0.24).translate(x, 0.34, z))
      add(M.steel, disc(0.2, 0.04).translate(x, 0.34, z + side * 0.12))
      add(M.frame, disc(0.07, 0.04).translate(x, 0.34, z + side * 0.14))
    }
  }
}

function lights(front, back, y) {
  for (const z of [-0.6, 0.6]) {
    box(M.lamp, 0.06, 0.13, 0.35, front, y, z)
    box(M.red, 0.06, 0.13, 0.35, back, y, z)
  }
  box(M.white, 0.05, 0.13, 0.5, back - 0.02, y - 0.25, 0) // number plate
}

// Vehicles point along +x. The street surface is y = 0.
export function car(x, z, angle, paint) {
  at(x, 0, z, angle, () => {
    profile(paint, [[-2.15, 0.35], [2.15, 0.35], [2.2, 0.75], [1.2, 0.95], [-1.9, 1], [-2.2, 0.85]], 1.8, 0.14)
    profile(M.glass, [[-1.45, 0.95], [1.15, 0.92], [0.45, 1.48], [-0.9, 1.48]], 1.62, 0.08)
    profile(paint, [[-0.98, 1.43], [0.5, 1.43], [0.36, 1.55], [-0.85, 1.55]], 1.66, 0.05)
    box(paint, 0.1, 0.52, 1.66, -0.2, 1.2, 0) // door pillar
    for (const side of [-1, 1]) box(paint, 0.18, 0.12, 0.22, 0.95, 1.05, side * 0.96, 0.04) // mirrors
    box(M.rubber, 4.1, 0.18, 1.7, 0, 0.36, 0)
    wheels(1.4, -1.4, 0.82)
    lights(2.2, -2.2, 0.72)
  })
}

export function van(x, z, angle) {
  at(x, 0, z, angle, () => {
    profile(M.white, [[-2.5, 0.4], [2.45, 0.4], [2.55, 1.1], [2.1, 1.4], [1.5, 2.3], [-2.5, 2.3]], 2, 0.15)
    profile(M.glass, [[1.0, 1.4], [2.07, 1.43], [1.55, 2.18], [1.0, 2.18]], 2.04, 0.02)
    for (const side of [-1, 1]) box(M.canvas, 2.6, 0.45, 0.03, -0.9, 1.35, side * 1.01)
    box(M.rubber, 4.9, 0.2, 1.9, 0, 0.42, 0)
    wheels(1.65, -1.65, 0.92)
    lights(2.55, -2.52, 0.85)
  })
}
