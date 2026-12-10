// Cars drive along their lanes, leave the edge of the block and come back.
// The two roads take turns at the junction, so cars never collide.
import { place } from './models.js'
import { pool } from './glow.js'

const SPEED = 6 // metres per second
const LOOP = 52 // metres per lap, including a stretch out of sight
const EDGE = 17.6 // cars appear and disappear this far from the centre
const FADE = 2 // they grow in and shrink out over this distance

// "phase" is each car's head start. It controls when it reaches the junction,
// so check for collisions if you change it.
const cars = [
  // Road along x
  { model: 'blue-sedan-car', axis: 'x', lane: 10, direction: 1, phase: 28.6 },
  { model: 'compact-cargo-van', axis: 'x', lane: 10, direction: 1, phase: 22.1 },
  { model: 'blue-hatchback-car', axis: 'x', lane: 14, direction: -1, phase: 4.6 },
  // Road along z
  { model: 'black-crossover-suv', axis: 'z', lane: 14, direction: 1, phase: 2.6 },
  { model: 'beige-sedan-car', axis: 'z', lane: 10, direction: -1, phase: 30.6 },
  { model: 'blue-sedan-car', axis: 'z', lane: 10, direction: -1, phase: 24.1 },
]

export function createTraffic() {
  // Models face +z, so turn them to face the way they drive
  const heading = (car) =>
    car.axis === 'x' ? (car.direction * Math.PI) / 2 : car.direction > 0 ? 0 : Math.PI

  const driving = cars.map((car) => {
    const object = place(car.model, 0, 0, 0, heading(car))
    object.add(pool(0, 0.05, 4.2, 2.6, 4.5)) // headlight beam
    return { ...car, object }
  })
  let travelled = 0

  function update(seconds) {
    travelled += seconds * SPEED
    for (const { object, axis, lane, direction, phase } of driving) {
      const along = ((travelled + phase) % LOOP) - LOOP / 2
      const position = along * direction
      object.position.set(axis === 'x' ? position : lane, 0, axis === 'x' ? lane : position)

      const size = Math.min(Math.max((EDGE - Math.abs(along)) / FADE, 0), 1)
      object.scale.setScalar(size)
      object.visible = size > 0
    }
  }

  update(0)
  return update
}
