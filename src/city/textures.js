// Textures are painted onto a <canvas> in code, so there are no image files.
import * as THREE from 'three'
import { random } from './random.js'

export function canvasTexture(draw, { size = 512, color = true } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d'), size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 8
  if (color) texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// Random dots and soft blotches: the "imperfections" of a surface
function grain(ctx, size, count, strength) {
  for (let i = 0; i < count; i++) {
    const shade = random() > 0.5 ? 255 : 0
    ctx.fillStyle = `rgba(${shade},${shade},${shade},${random() * strength})`
    ctx.fillRect(random() * size, random() * size, 1 + random() * 2, 1 + random() * 2)
  }
}

function stains(ctx, size, count, alpha) {
  for (let i = 0; i < count; i++) {
    const x = random() * size
    const y = random() * size
    const r = 20 + random() * 80
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r)
    gradient.addColorStop(0, `rgba(60,50,40,${random() * alpha})`)
    gradient.addColorStop(1, 'rgba(60,50,40,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
}

export const surface = (base, { dots = 9000, strength = 0.12, dirt = 0.08 } = {}) =>
  canvasTexture((ctx, size) => {
    ctx.fillStyle = base
    ctx.fillRect(0, 0, size, size)
    stains(ctx, size, 40, dirt)
    grain(ctx, size, dots, strength)
  })

// Rows of bricks, pavers or planks, each with a slightly different tone
export const tiles = ({ columns, rows, hue, saturation, lightness, variation, joint, offset = true }) =>
  canvasTexture((ctx, size) => {
    ctx.fillStyle = joint
    ctx.fillRect(0, 0, size, size)
    const w = size / columns
    const h = size / rows
    for (let row = 0; row < rows; row++) {
      const shift = offset && row % 2 ? w / 2 : 0
      for (let col = -1; col < columns; col++) {
        // The same column index on both edges gets the same tone
        const tone = lightness + (random() - 0.5) * variation
        ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${tone}%)`
        ctx.fillRect(col * w + shift + 2, row * h + 2, w - 4, h - 4)
      }
    }
    grain(ctx, size, 7000, 0.12)
    stains(ctx, size, 20, 0.1)
  })

// Grey-scale map: darker areas are shinier
export const roughness = () =>
  canvasTexture((ctx, size) => {
    ctx.fillStyle = '#e0e0e0'
    ctx.fillRect(0, 0, size, size)
    stains(ctx, size, 60, 0.35)
    grain(ctx, size, 8000, 0.3)
  }, { color: false })
