// People walk along fixed routes while their walk animation plays.
import * as THREE from 'three'
import { place } from './models.js'

const PAVEMENT = 0.18
const PARK = 0.25

// A circle of points around the fountain
const ring = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2
  return [0.5 + Math.cos(angle) * 2.2, Math.sin(angle) * 2.2]
})

// How fast each walk animation covers ground, in metres per second.
// Moving at the same speed stops the feet from sliding.
const PACE = { female: 1.22, male: 1.01 }

// route = [x, z] points. loop: go round. Otherwise walk there and back.
const people = [
  { model: 'female-adult-01', y: PARK, route: ring, start: 0 },
  { model: 'female-adult-02', y: PARK, route: ring, start: 7 },
  { model: 'male-adult-02', y: PAVEMENT, route: [[-18, 4.6], [-9.6, 4.6]], start: 3 },
  { model: 'female-adult-04', y: PAVEMENT, route: [[-18, 17.1], [6, 17.1]], start: 15 },
  { model: 'male-adult-04', y: PAVEMENT, route: [[6.35, -18], [6.35, 5]], start: 5 },
  { model: 'male-adult-03', y: PAVEMENT, route: [[17, -18], [17, 6]], start: 20 },
]

export function createWalkers() {
  const walkers = people.map((person) => {
    const points = person.route.map(([x, z]) => new THREE.Vector2(x, z))
    // There and back again is just a loop that returns to the start
    points.push(points[0])
    const lengths = points.slice(1).map((point, i) => point.distanceTo(points[i]))
    return {
      ...person,
      points,
      lengths,
      total: lengths.reduce((sum, length) => sum + length, 0),
      travelled: person.start,
      speed: person.model.startsWith('female') ? PACE.female : PACE.male,
      object: place(`people/${person.model}`, 0, person.y, 0),
    }
  })

  return function update(seconds) {
    for (const walker of walkers) {
      const { object, points, lengths, speed, y } = walker
      object.userData.mixer?.update(seconds) // once the model has loaded

      walker.travelled += seconds * speed
      let left = walker.travelled % walker.total
      let i = 0
      while (left > lengths[i]) left -= lengths[i++]
      const from = points[i]
      const to = points[i + 1]
      const t = left / lengths[i]

      object.position.set(THREE.MathUtils.lerp(from.x, to.x, t), y, THREE.MathUtils.lerp(from.y, to.y, t))
      object.rotation.y = Math.atan2(to.x - from.x, to.y - from.y)
    }
  }
}
