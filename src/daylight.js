// Day, golden hour and night: the settings for each, the buttons that
// choose between them, and a smooth fade from one to the next.
import * as THREE from 'three'
import { M } from './city/materials.js'
import { glowing } from './city/glazing.js'

// Edit these to change how each time of day looks.
const MODES = {
  day: {
    label: 'Day',
    background: '#dcd9d3', sky: '#cfe0ff', ground: '#8a7660', fill: 0.8,
    sun: '#ffe2bd', sunStrength: 3, sunPosition: [18, 40, 30],
    reflections: 0.45, rooms: 0, lamps: 0,
  },
  golden: {
    label: 'Golden hour',
    background: '#e7b58c', sky: '#ffc9a0', ground: '#9a6a55', fill: 1.15,
    sun: '#ffa24d', sunStrength: 4.4, sunPosition: [30, 22, 18],
    reflections: 0.35, rooms: 0.3, lamps: 0.25,
  },
  night: {
    label: 'Night',
    background: '#121829', sky: '#4a5f9c', ground: '#171a24', fill: 0.55,
    sun: '#9db4ff', sunStrength: 0.5, sunPosition: [-20, 35, 22], // moonlight
    reflections: 0.08, rooms: 1, lamps: 1,
  },
}

export function createDaylight(scene, lights) {
  const [hemisphere, sun] = lights.children

  // Current values. They ease towards the chosen mode every frame.
  const now = structuredClone(MODES.day)
  const colors = ['background', 'sky', 'ground', 'sun']
  const numbers = ['fill', 'sunStrength', 'reflections', 'rooms', 'lamps']
  for (const key of colors) now[key] = new THREE.Color(now[key])
  now.sunPosition = new THREE.Vector3(...now.sunPosition)
  let target = MODES.day
  const color = new THREE.Color()
  const position = new THREE.Vector3()

  const buttons = document.createElement('nav')
  buttons.className = 'modes'
  for (const [name, mode] of Object.entries(MODES)) {
    const button = document.createElement('button')
    button.textContent = mode.label
    button.setAttribute('aria-pressed', name === 'day')
    button.addEventListener('click', () => {
      target = mode
      for (const other of buttons.children) other.setAttribute('aria-pressed', other === button)
    })
    buttons.append(button)
  }
  document.body.append(buttons)

  // "city.userData.night" is a list of functions that switch things on
  return function update(seconds, city) {
    const amount = 1 - Math.exp(-3 * seconds)
    for (const key of colors) now[key].lerp(color.set(target[key]), amount)
    for (const key of numbers) now[key] += (target[key] - now[key]) * amount
    now.sunPosition.lerp(position.set(...target.sunPosition), amount)

    scene.background.copy(now.background)
    scene.environmentIntensity = now.reflections
    hemisphere.color.copy(now.sky)
    hemisphere.groundColor.copy(now.ground)
    hemisphere.intensity = now.fill
    sun.color.copy(now.sun)
    sun.intensity = now.sunStrength
    sun.position.copy(now.sunPosition)

    // Windows and lamps
    for (const { material, day, night } of glowing) {
      material.emissiveIntensity = day + (night - day) * now.rooms
    }
    M.lamp.emissiveIntensity = 0.2 + now.lamps * 2.5
    for (const switchOn of city.userData.night) switchOn(now.lamps)
  }
}
