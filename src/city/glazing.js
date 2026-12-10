// What you see in the windows: painted reflections, curtains and rooms.
import * as THREE from 'three'
import { canvasTexture } from './textures.js'
import { random } from './random.js'

function sky(ctx, size, top, bottom) {
  const gradient = ctx.createLinearGradient(0, 0, 0, size)
  gradient.addColorStop(0, top)
  gradient.addColorStop(1, bottom)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
}

// A soft diagonal streak, like light glancing off glass
function glare(ctx, size) {
  ctx.fillStyle = 'rgba(210,230,245,0.16)'
  for (const [start, width] of [[0.15, 0.22], [0.48, 0.07]]) {
    ctx.beginPath()
    ctx.moveTo(size * start, size)
    ctx.lineTo(size * (start + width), size)
    ctx.lineTo(size * (start + width + 0.45), 0)
    ctx.lineTo(size * (start + 0.45), 0)
    ctx.fill()
  }
}

// Windows that light up: their glow by day and by night
export const glowing = []

function pane(draw, glow = 0, night = 0) {
  const map = canvasTexture((ctx, size) => {
    draw(ctx, size)
    glare(ctx, size)
  }, { size: 256 })
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.08, metalness: 0.25 })
  Object.assign(material, { emissive: new THREE.Color('#ffd9a8'), emissiveMap: map, emissiveIntensity: glow })
  glowing.push({ material, day: glow, night })
  material.userData.tile = 0 // keep the pane's own texture coordinates
  return material
}

const reflection = () => pane((ctx, s) => sky(ctx, s, '#8aa6bd', '#26323c'))

const curtains = (color, night) =>
  pane((ctx, s) => {
    sky(ctx, s, '#6f879b', '#232c34')
    for (const [from, to] of [[0, 0.3], [0.74, 1]]) {
      for (let x = from * s; x < to * s; x += 12) {
        ctx.fillStyle = color
        ctx.fillRect(x, 0, 11, s)
        ctx.fillStyle = 'rgba(0,0,0,0.22)'
        ctx.fillRect(x, 0, 4, s)
      }
    }
  }, 0, night)

const blinds = () =>
  pane((ctx, s) => {
    sky(ctx, s, '#7d95a9', '#28323b')
    ctx.fillStyle = '#c9c4b8'
    for (let y = 0; y < s * 0.55; y += 11) ctx.fillRect(0, y, s, 8)
  }, 0, 0.7)

const litRoom = () =>
  pane((ctx, s) => {
    sky(ctx, s, '#f0c27c', '#8a5a33')
    ctx.fillStyle = '#4a2f20'
    ctx.fillRect(s * 0.1, s * 0.68, s * 0.5, s * 0.32) // sofa
    ctx.fillRect(s * 0.72, s * 0.3, s * 0.2, s * 0.7) // shelves
    ctx.fillStyle = '#ffe9bd'
    ctx.beginPath()
    ctx.arc(s * 0.35, s * 0.32, s * 0.09, 0, Math.PI * 2) // lamp
    ctx.fill()
  }, 0.35, 1.4)

const homes = [reflection(), reflection(), reflection(), curtains('#d9d2c2', 0.8), curtains('#a5634c', 0.9), blinds()]
const lit = litRoom()

export const homeGlass = () => (random() < 0.12 ? lit : homes[Math.floor(random() * homes.length)])

export const shopGlass = pane((ctx, s) => {
  sky(ctx, s, '#e9b873', '#5d3d27')
  ctx.fillStyle = '#3d281b'
  for (const y of [0.3, 0.46]) ctx.fillRect(s * 0.06, s * y, s * 0.88, 5) // shelves
  for (let x = 0.09; x < 0.9; x += 0.07) {
    ctx.fillStyle = ['#f3ead8', '#2f5548', '#9c4a34'][Math.floor(random() * 3)]
    ctx.fillRect(s * x, s * 0.23, 9, 18) // jars and cups
    ctx.fillRect(s * x, s * 0.39, 9, 18)
  }
  ctx.fillStyle = '#6b432a'
  ctx.fillRect(0, s * 0.68, s, s * 0.32) // counter
  ctx.fillStyle = '#ffe9bd'
  for (const x of [0.25, 0.55, 0.82]) {
    ctx.fillRect(s * x, 0, 2, s * 0.12)
    ctx.beginPath()
    ctx.arc(s * x, s * 0.14, 9, 0, Math.PI * 2) // hanging lamps
    ctx.fill()
  }
}, 0.3, 1.3)

export const sign = (() => {
  const map = canvasTexture((ctx, s) => {
    ctx.fillStyle = '#26453c'
    ctx.fillRect(0, 0, s, s)
    ctx.fillStyle = '#f1e8d3'
    ctx.font = `600 ${s * 0.11}px Georgia, serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    // The board is wide and short, so stretch the lettering to suit
    ctx.translate(s / 2, s / 2)
    ctx.scale(1, 6.5)
    ctx.fillText('CORNER CAFÉ', 0, 0)
  })
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.6 })
  material.userData.tile = 0
  return material
})()
