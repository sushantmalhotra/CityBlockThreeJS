import { at, box, cylinder, sphere, rod } from './builder.js'
import { M } from './materials.js'
import { pick, random } from './random.js'

export function streetlight(x, y, z, angle) {
  at(x, y, z, angle, () => {
    cylinder(M.frame, 0.16, 0.2, 0.4, 0, 0.2, 0)
    cylinder(M.frame, 0.06, 0.09, 5.2, 0, 2.8, 0)
    rod(M.frame, [0, 5.35, 0], [0, 5.55, 1.2], 0.045)
    box(M.frame, 0.32, 0.12, 0.65, 0, 5.55, 1.35, 0.05)
    box(M.lamp, 0.22, 0.03, 0.45, 0, 5.47, 1.35)
  })
}

export function bench(x, y, z, angle) {
  at(x, y, z, angle, () => {
    for (let i = 0; i < 3; i++) {
      box(M.wood, 1.8, 0.05, 0.13, 0, 0.45, -0.16 + i * 0.16)
      box(M.wood, 1.8, 0.12, 0.04, 0, 0.62 + i * 0.15, -0.27 - i * 0.025)
    }
    for (const side of [-0.75, 0.75]) {
      box(M.frame, 0.08, 0.44, 0.45, side, 0.22, 0)
      box(M.frame, 0.07, 0.55, 0.06, side, 0.7, -0.31)
    }
  })
}

export function person(x, y, z, angle, shirt) {
  at(x, y, z, angle, () => {
    for (const side of [-0.1, 0.1]) {
      rod(M.frame, [side, 0.05, side], [side * 0.8, 0.85, 0], 0.075)
      rod(shirt, [side * 2.2, 1.38, 0], [side * 2.8, 0.85, -side * 0.7], 0.055)
      box(M.rubber, 0.13, 0.08, 0.25, side, 0.04, side + 0.04)
    }
    cylinder(shirt, 0.2, 0.15, 0.62, 0, 1.15, 0)
    sphere(shirt, 0.19, 0, 1.4, 0)
    sphere(M.skin, 0.13, 0, 1.68, 0)
    sphere(pick([M.bark, M.rubber, M.terracotta]), 0.13, 0, 1.73, -0.03)
  })
}

export function bin(x, y, z) {
  cylinder(M.canvas, 0.28, 0.24, 0.85, x, y + 0.43, z, 14)
  cylinder(M.frame, 0.31, 0.31, 0.08, x, y + 0.9, z, 14)
}

export function hydrant(x, y, z) {
  cylinder(M.red, 0.13, 0.17, 0.6, x, y + 0.3, z)
  sphere(M.red, 0.14, x, y + 0.6, z)
  rod(M.red, [x - 0.23, y + 0.4, z], [x + 0.23, y + 0.4, z], 0.07)
}

export function bollard(x, y, z) {
  cylinder(M.frame, 0.08, 0.1, 0.8, x, y + 0.4, z)
  sphere(M.steel, 0.09, x, y + 0.82, z)
}

export function bicycle(x, y, z, angle) {
  at(x, y, z, angle, () => {
    const paint = pick([M.red, M.blue, M.cream])
    const wheel = [-0.55, 0.55]
    for (const cx of wheel) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2
        const b = ((i + 1) / 16) * Math.PI * 2
        rod(M.rubber, [cx + Math.cos(a) * 0.34, 0.36 + Math.sin(a) * 0.34, 0], [cx + Math.cos(b) * 0.34, 0.36 + Math.sin(b) * 0.34, 0], 0.025)
        if (i % 2) rod(M.steel, [cx, 0.36, 0], [cx + Math.cos(a) * 0.33, 0.36 + Math.sin(a) * 0.33, 0], 0.006)
      }
    }
    const frame = [[[-0.55, 0.36], [-0.2, 0.8]], [[-0.2, 0.8], [0.35, 0.8]], [[0.35, 0.8], [0, 0.36]], [[0, 0.36], [-0.2, 0.8]], [[0, 0.36], [-0.55, 0.36]], [[0.55, 0.36], [0.32, 0.95]]]
    for (const [a, b] of frame) rod(paint, [...a, 0], [...b, 0], 0.025)
    box(M.rubber, 0.25, 0.06, 0.1, -0.22, 0.87 + random() * 0.03, 0)
    rod(M.frame, [0.32, 0.97, -0.25], [0.32, 0.97, 0.25], 0.02)
  })
}
