import * as THREE from 'three'
import { at, add, box, cylinder, rod } from './builder.js'
import { M } from './materials.js'
import { homeGlass, shopGlass, sign } from './glazing.js'
import { random, pick } from './random.js'
import { shrub, planter } from './vegetation.js'
import { place } from './models.js'

const DEPTH = 0.25 // how far windows sit back from the wall face
let holes = [] // openings collected for the wall being drawn

// Runs "draw" once per wall. Inside it, x runs along the wall,
// y is height and z = 0 is the wall surface (positive z points outwards).
// "layers" are [material, bottom, top] and become the wall, with openings cut out.
function walls(width, depth, draw, layers = []) {
  const sides = [
    [0, depth / 2, 0, width],
    [width / 2, 0, Math.PI / 2, depth],
    [0, -depth / 2, Math.PI, width],
    [-width / 2, 0, -Math.PI / 2, depth],
  ]
  sides.forEach(([x, z, angle, length], side) =>
    at(x, 0, z, angle, () => {
      holes = []
      draw(length, side)
      // Side walls fit between the front and back walls
      const half = length / 2 - (side % 2 ? DEPTH : 0)
      for (const [material, bottom, top] of layers) wallSkin(material, half, bottom, top)
    }),
  )
}

function rectangle(path, left, right, bottom, top) {
  path.moveTo(left, bottom)
  path.lineTo(right, bottom)
  path.lineTo(right, top)
  path.lineTo(left, top)
  path.closePath()
  return path
}

function wallSkin(material, half, bottom, top) {
  const shape = rectangle(new THREE.Shape(), -half, half, bottom, top)
  for (const { x, y, w, h } of holes) {
    if (y < bottom || y > top) continue
    shape.holes.push(rectangle(new THREE.Path(), x - w / 2, x + w / 2, y - h / 2, y + h / 2))
  }
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false })
  add(material, geometry.translate(0, 0, -DEPTH))
}

function window_(x, y, w, h, { sill = M.concrete, bars = true, glass = homeGlass() } = {}) {
  holes.push({ x, y, w, h })
  const back = -DEPTH + 0.02
  add(glass, new THREE.PlaneGeometry(w, h).translate(x, y, back))
  for (const side of [-1, 1]) {
    box(M.white, 0.08, h, 0.09, x + side * (w / 2 - 0.04), y, back + 0.04)
    box(M.white, w, 0.08, 0.09, x, y + side * (h / 2 - 0.04), back + 0.04)
  }
  if (bars) {
    box(M.white, 0.06, h, 0.06, x, y, back + 0.03)
    box(M.white, w, 0.05, 0.05, x, y + h * 0.2, back + 0.03)
  }
  if (sill) box(sill, w + 0.24, 0.1, DEPTH + 0.14, x, y - h / 2 - 0.05, (0.14 - DEPTH) / 2)
}

function door(x, w, h) {
  holes.push({ x, y: h / 2 + 0.02, w, h })
  const back = -DEPTH + 0.02
  box(M.frame, w, h, 0.04, x, h / 2, back)
  for (const side of [-1, 1]) {
    add(homeGlass(), new THREE.PlaneGeometry(w / 2 - 0.18, h - 0.4).translate(x + (side * w) / 4, h / 2 + 0.05, back + 0.03))
    box(M.steel, 0.04, 0.6, 0.06, x + side * 0.1, 1.1, back + 0.07)
  }
  box(M.stone, w + 0.8, 0.12, 0.9, x, 0.06, 0.4)
  box(M.stone, w + 1.2, 0.06, 1.3, x, 0.03, 0.55)
  box(M.frame, w + 1, 0.12, 1.1, x, h + 0.35, 0.55) // canopy
  box(M.lamp, 0.5, 0.04, 0.2, x, h + 0.27, 0.6)
  box(M.steel, 0.22, 0.34, 0.04, x + w / 2 + 0.35, 1.35, 0.02) // intercom
}

function balcony(x, y, w) {
  box(M.concrete, w, 0.18, 1.2, x, y, 0.6)
  box(M.frame, w, 0.06, 0.06, x, y + 1.1, 1.17)
  for (const side of [-1, 1]) box(M.frame, 0.06, 0.06, 1.2, x + (side * w) / 2, y + 1.1, 0.6)
  for (let i = 0; i <= w / 0.16; i++) {
    box(M.frame, 0.025, 1, 0.025, x - w / 2 + i * 0.16, y + 0.6, 1.17)
  }
  if (random() < 0.6) planter(x + (random() - 0.5) * (w - 1), y + 0.09, 0.85, 0.7)
  if (random() < 0.4) {
    // a chair
    box(M.wood, 0.45, 0.06, 0.45, x + 0.5, y + 0.55, 0.55)
    box(M.wood, 0.45, 0.5, 0.06, x + 0.5, y + 0.82, 0.33)
    box(M.frame, 0.4, 0.45, 0.4, x + 0.5, y + 0.32, 0.55)
  }
}

// Flat roof with parapet, air-conditioning units, vents and a stair hut
function roof(width, height, depth, wallMaterial) {
  box(M.roof, width - 0.2, 0.1, depth - 0.2, 0, height + 0.05, 0)
  walls(width, depth, (length) => {
    box(wallMaterial, length, 0.8, 0.25, 0, height + 0.4, -0.125)
    box(M.concrete, length + 0.1, 0.1, 0.36, 0, height + 0.85, -0.12)
  })
  box(wallMaterial, 2.4, 2.3, 2.6, -width / 4, height + 1.15, -depth / 6)
  box(M.concrete, 2.6, 0.12, 2.8, -width / 4, height + 2.36, -depth / 6)
  box(M.frame, 0.9, 1.9, 0.06, -width / 4, height + 1, -depth / 6 + 1.32)
  for (const z of [-1.2, 0.6]) {
    box(M.steel, 1.3, 0.7, 1, width / 4, height + 0.45, z, 0.06)
    cylinder(M.frame, 0.35, 0.35, 0.05, width / 4, height + 0.83, z, 16)
  }
  for (const x of [0, 0.6]) cylinder(M.steel, 0.12, 0.12, 0.9, x, height + 0.5, depth / 3)
}

export function apartmentTower(width = 10, depth = 10) {
  const ground = 4
  const floor = 3.1
  const floors = 5
  const height = ground + floors * floor
  box(M.frame, width - DEPTH * 2, height, depth - DEPTH * 2, 0, height / 2, 0)

  walls(width, depth, (length, side) => {
    box(M.concrete, length + 0.3, 0.22, 0.3, 0, ground, 0.08)
    if (side === 0) door(0, 2, 2.7)
    for (const x of [-3.2, 3.2]) window_(x, 1.9, 2, 2.2)
    if (side !== 0) window_(0, 1.9, 2, 2.2)
    // Vertical timber panel
    box(M.wood, 0.9, floors * floor - 0.3, 0.08, -1.55, ground + (floors * floor) / 2, 0)
    for (let i = 0; i < floors; i++) {
      const y = ground + i * floor
      box(M.concrete, length + 0.08, 0.1, 0.1, 0, y + floor, 0)
      window_(-3.3, y + 1.6, 1.5, 1.7)
      window_(0, y + 1.6, 1.4, 1.7)
      if (side < 2) {
        window_(2.9, y + 1.25, 2.2, 2.3, { sill: null })
        balcony(2.9, y, 3.2)
      } else window_(3.1, y + 1.6, 1.5, 1.7)
    }
    rod(M.steel, [length / 2 - 0.25, 0, 0.1], [length / 2 - 0.25, height, 0.1], 0.06) // drain pipe
  }, [[M.stone, 0, ground], [M.plaster, ground, height]])
  solarPanels(1.6, height, 2.8)
  roof(width, height, depth, M.plaster)
}

export function brickResidence(width = 11, depth = 8) {
  const floor = 3.2
  const height = floor * 4
  box(M.frame, width - DEPTH * 2, height, depth - DEPTH * 2, 0, height / 2, 0)
  walls(width, depth, (length, side) => {
    // Stone plinth, leaving a gap for the front door
    if (side === 0) {
      box(M.stone, 3.4, 0.8, 0.12, -3.8, 0.4, 0)
      box(M.stone, 5.9, 0.8, 0.12, 2.55, 0.4, 0)
    } else box(M.stone, length + 0.12, 0.8, 0.12, 0, 0.4, 0)
    const bays = Math.round(length / 2.7)
    for (let level = 0; level < 4; level++) {
      for (let i = 0; i < bays; i++) {
        const x = (i - (bays - 1) / 2) * (length / bays)
        if (level === 0 && side === 0 && i === 1) {
          door(x, 1.3, 2.5)
          continue
        }
        const y = level * floor + 1.75
        window_(x, y, 1.15, 1.75)
        box(M.stone, 1.45, 0.24, 0.14, x, y + 1, 0.03) // lintel
        box(M.stone, 0.22, 0.34, 0.18, x, y + 1.03, 0.04) // keystone
        if (level && random() < 0.18) planter(x, y - 0.93, 0.18, 1.1) // window box
        else if (level && random() < 0.12) airUnit(x, y - 1.25)
      }
      if (level) box(M.stone, length + 0.1, 0.12, 0.12, 0, level * floor, 0)
    }
    box(M.stone, length + 0.5, 0.2, 0.35, 0, height - 0.1, 0.08) // cornice
    box(M.stone, length + 0.3, 0.14, 0.2, 0, height - 0.3, 0.05)
    for (let x = -length / 2 + 0.2; x < length / 2; x += 0.4) box(M.stone, 0.16, 0.16, 0.2, x, height - 0.45, 0.08)
    rod(M.frame, [-length / 2 + 0.3, 0, 0.1], [-length / 2 + 0.3, height - 0.5, 0.1], 0.07) // drain pipe
  }, [[M.brick, 0, height]])
  roof(width, height, depth, M.brick)
}

export function cafe(width = 10, depth = 7) {
  const height = 4
  box(M.frame, width - DEPTH * 2, height, depth - DEPTH * 2, 0, height / 2, 0)
  box(M.wood, width + 0.5, 0.3, depth + 0.5, 0, height + 0.15, 0)

  walls(width, depth, (length, side) => {
    if (side >= 2) {
      for (const x of [-1.8, 1.8]) window_(x, 2, 1.4, 1.5)
      return
    }
    for (const x of [-length / 3.2, length / 3.2]) {
      window_(x, 1.65, length / 3.4, 2.5, { sill: M.wood, glass: shopGlass })
    }
    door(0, 1.4, 2.6)
    // Striped awnings over the shop windows
    for (const centre of [-length / 3.2, length / 3.2]) {
      for (let i = 0; i < 8; i++) {
        const stripe = new THREE.BoxGeometry(0.34, 0.06, 1.35).rotateX(0.38)
        add(i % 2 ? M.white : M.canvas, stripe.translate(centre - 1.2 + i * 0.34, 3.25, 0.66))
      }
    }
    box(M.canvas, 3.1, 0.5, 0.08, 0, 3.65, 0.05)
    add(sign, new THREE.PlaneGeometry(3, 0.44).translate(0, 3.65, 0.1))
  }, [[M.plaster, 0, height]])

  // Rooftop terrace
  const deck = height + 0.3
  walls(width + 0.3, depth + 0.3, (length) => {
    box(M.frame, length, 0.07, 0.07, 0, deck + 1.05, 0)
    for (let x = -length / 2; x <= length / 2; x += 0.9) box(M.frame, 0.05, 1.05, 0.05, x, deck + 0.52, 0)
  })
  for (const x of [-2.6, 2]) {
    table(x, deck, 0)
    rod(M.steel, [x, deck, 0], [x, deck + 2.4, 0], 0.04)
    add(x < 0 ? M.terracotta : M.canvas, new THREE.ConeGeometry(1.5, 0.55, 8).translate(x, deck + 2.5, 0))
  }
  place('man-drinking-coffee', -1.3, deck, 0.6, -1.4)
  for (const x of [-4.3, 4.3]) {
    planter(x, deck, -2.8, 1.2)
    shrub(x, deck + 0.3, 2.9, 0.4)
  }
}

export function table(x, y, z) {
  cylinder(M.white, 0.5, 0.5, 0.05, x, y + 0.75, z, 18)
  cylinder(M.frame, 0.04, 0.04, 0.75, x, y + 0.37, z)
  cylinder(M.frame, 0.28, 0.3, 0.04, x, y + 0.02, z)
  cylinder(pick([M.terracotta, M.white]), 0.07, 0.05, 0.14, x + 0.18, y + 0.85, z + 0.1) // cup
  for (const side of [-1, 1]) {
    const cx = x + side * 0.85
    box(M.wood, 0.45, 0.06, 0.45, cx, y + 0.48, z)
    box(M.wood, 0.06, 0.5, 0.45, cx + side * 0.2, y + 0.75, z)
    for (const dz of [-0.17, 0.17]) box(M.frame, 0.4, 0.46, 0.04, cx, y + 0.23, z + dz)
  }
}

function solarPanels(x, y, z) {
  for (let i = 0; i < 3; i++) {
    const tilted = (w, h, d, lift) => new THREE.BoxGeometry(w, h, d).translate(0, lift, 0).rotateX(0.35).translate(x + i * 1.15, y + 0.45, z)
    add(M.steel, tilted(1.05, 0.05, 1.5, 0))
    add(M.glass, tilted(0.95, 0.02, 1.4, 0.036))
    box(M.frame, 0.9, 0.4, 0.08, x + i * 1.15, y + 0.28, z - 0.4)
  }
}

// Wall-mounted air conditioner
function airUnit(x, y) {
  box(M.white, 0.8, 0.45, 0.3, x, y, 0.16, 0.04)
  add(M.frame, new THREE.CircleGeometry(0.17, 16).translate(x - 0.15, y, 0.32))
}
