// The layout of the city block. 1 unit = 1 metre.
// The block is 40 x 40. Roads run along the two edges nearest the camera.
import * as THREE from 'three'
import { at, box, cylinder, build } from './builder.js'
import { M } from './materials.js'
import { tree, shrub, planter, buildLeaves, useMaterials } from './vegetation.js'
import { apartmentTower, brickResidence, cafe, table } from './buildings.js'
import { place, loadModels } from './models.js'
import { pool, setPools } from './glow.js'
import { createTraffic } from './traffic.js'
import { createWalkers } from './walkers.js'
import { streetlight, bench, bin, hydrant, bollard, bicycle } from './props.js'
import { between } from './random.js'

const CURB = 0.18 // sidewalk height above the road

// A flat slab described by its edges
function slab(material, x1, x2, z1, z2, bottom, top) {
  box(material, x2 - x1, top - bottom, z2 - z1, (x1 + x2) / 2, (bottom + top) / 2, (z1 + z2) / 2)
}

function ground() {
  slab(M.base, -20, 20, -20, 20, -1.6, -0.4)
  slab(M.asphalt, -20, 20, -20, 20, -0.4, 0)
  // Sidewalks: the main block, then the thin strips across each road
  const pavements = [[-20, 8, -20, 8], [16, 20, -20, 8], [-20, 8, 16, 20], [16, 20, 16, 20]]
  for (const [x1, x2, z1, z2] of pavements) {
    slab(M.kerb, x1, x2, z1, z2, 0, CURB - 0.01)
    slab(M.paving, x1 + 0.2, x2 - 0.2, z1 + 0.2, z2 - 0.2, 0, CURB)
  }
  // Lane lines
  for (let v = -19; v < 7; v += 3) {
    slab(M.marking, v, v + 1.6, 11.93, 12.07, 0, 0.012)
    slab(M.marking, 11.93, 12.07, v, v + 1.6, 0, 0.012)
  }
  // Zebra crossings and stop lines
  for (let v = 8.5; v < 15.8; v += 1.1) {
    slab(M.marking, 4.8, 7.4, v, v + 0.55, 0, 0.014)
    slab(M.marking, v, v + 0.55, 4.8, 7.4, 0, 0.014)
  }
  slab(M.marking, 3.9, 4.2, 12.2, 15.8, 0, 0.014)
  slab(M.marking, 12.2, 15.8, 3.9, 4.2, 0, 0.014)
  // Manhole covers and drains
  for (const [x, z] of [[-6, 13.8], [13.6, -6], [12, 13]]) cylinder(M.frame, 0.45, 0.45, 0.02, x, 0.01, z, 20)
  for (const x of [-15, -4]) slab(M.frame, x, x + 0.7, 15.55, 15.9, 0, 0.02)
  slab(M.yellow, -19.8, 3.5, 15.75, 15.87, 0, 0.012)
}

function park() {
  const lawn = CURB + 0.05
  slab(M.kerb, -5.6, 6.2, -6.8, 6.2, CURB, lawn - 0.01)
  slab(M.grass, -5.4, 6, -6.6, 6, CURB, lawn)
  slab(M.paving, -5.4, 6, -0.9, 0.9, CURB, lawn + 0.015)
  slab(M.paving, -0.4, 1.4, -6.6, 6, CURB, lawn + 0.02)

  // Fountain
  cylinder(M.stone, 1.7, 1.8, 0.5, 0.5, lawn + 0.25, 0, 28)
  cylinder(M.glass, 1.45, 1.45, 0.05, 0.5, lawn + 0.51, 0, 28)
  cylinder(M.stone, 0.18, 0.3, 1.2, 0.5, lawn + 0.9, 0)
  cylinder(M.stone, 0.65, 0.25, 0.2, 0.5, lawn + 1.55, 0, 20)

  tree(-3.4, lawn, -4.4, 1.15)
  tree(3.9, lawn, -4.2, 0.95)
  tree(-3.9, lawn, 4, 0.85)
  tree(4.6, lawn, 4.4, 0.7)
  bench(-2.4, lawn, -1.4, 0)
  bench(3.4, lawn, 1.4, Math.PI)
  bench(-0.9, lawn, 3.4, Math.PI / 2)
  bin(-3.7, lawn, -1.4)
  for (let i = 0; i < 26; i++) {
    shrub(between(-5, -1), lawn, between(-6.2, -5.6), between(0.25, 0.45))
    shrub(between(2, 5.6), lawn, between(5.2, 5.7), between(0.2, 0.35))
  }
}

function streetLife() {
  const y = CURB
  for (const x of [-16, -6, 3]) streetlight(x, y, 7.4, 0)
  for (const z of [-14, -4, 3]) streetlight(7.4, y, z, Math.PI / 2)
  streetlight(-8, y, 16.6, Math.PI)
  streetlight(16.6, y, -8, -Math.PI / 2)

  // Street trees in square pits
  const pits = [[-18.5, 6.8], [-11, 6.8], [-2, 18], [-12, 18], [6.8, -10], [6.8, -17], [18, -3], [18, -15], [18, 18]]
  for (const [x, z] of pits) {
    box(M.soil, 1.2, 0.02, 1.2, x, y + 0.01, z)
    place('linden-tree', x, y, z, between(0, 6), between(0.9, 1.1))
  }
  for (let v = -3; v <= 4; v += 1.4) bollard(7.7, y, v)
  hydrant(-8.5, y, 7.5)
  bin(5.5, y, 7.3)
  bin(7.4, y, -7.5)
  for (let i = 0; i < 3; i++) bicycle(-5 + i * 0.8, y, 6.9, Math.PI / 2)
  for (const x of [-9, 3]) planter(x, y, 18.8, 2.2)

  // Café seating on the pavement
  table(-17, y, 6)
  table(-13.6, y, 6)
  planter(-8, y, 4.6, 1.8)

  // Delivery boxes by the brick building
  box(M.wood, 0.7, 0.55, 0.6, 1.2, y + 0.28, -8.6, 0.03)
  box(M.wood, 0.5, 0.4, 0.5, 1.2, y + 0.76, -8.6, 0.03)
}

// Light on the ground under each street lamp, and outside the café
function nightLights() {
  const group = new THREE.Group()
  const lamps = [[-16, 8.75], [-6, 8.75], [3, 8.75], [8.75, -14], [8.75, -4], [8.75, 3], [-8, 15.25], [15.25, -8]]
  for (const [x, z] of lamps) group.add(pool(x, CURB + 0.04, z, 7))
  group.add(pool(-13.5, CURB + 0.05, 4.8, 12, 5), pool(-7.6, CURB + 0.06, 0, 4, 9))

  // A few real lights, so nearby walls and people are lit too
  const real = [[-13.5, 3.2, 5], [0.5, 4, 0], [-1.9, 3, -9], [8.5, 4.5, 8.5]].map(([x, y, z]) => {
    const light = new THREE.PointLight('#ffbd6e', 0, 16)
    light.position.set(x, y, z)
    group.add(light)
    return light
  })

  const switchOn = (strength) => {
    setPools(strength)
    for (const light of real) light.intensity = strength * 25
  }
  return { group, switchOn }
}

export function createCity(onModelsLoaded) {
  useMaterials(M)
  ground()
  at(-13.5, CURB, -13, 0, () => apartmentTower())
  at(-0.5, CURB, -14, 0, () => brickResidence())
  at(-13.5, CURB, 0, 0, () => cafe())
  park()
  streetLife()
  const driveCars = createTraffic()
  const walkPeople = createWalkers()

  const city = new THREE.Group()
  // Called every frame
  city.userData.update = (seconds) => {
    driveCars(seconds)
    walkPeople(seconds)
  }
  const lamps = nightLights()
  city.add(build(), buildLeaves(), lamps.group)
  city.userData.night = [lamps.switchOn]
  loadModels(city).then(onModelsLoaded)
  return city
}
