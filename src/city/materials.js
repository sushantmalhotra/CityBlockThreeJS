import * as THREE from 'three'
import { surface, tiles, roughness } from './textures.js'

const rough = roughness()
// A bump map fakes depth, such as the gaps between bricks
const relief = (material, depth) => Object.assign(material, { bumpMap: material.map, bumpScale: depth })

// "tile" = how many metres one copy of the texture covers
function pbr(options, tile = 4) {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.85, ...options })
  material.userData.tile = tile
  return material
}
const textured = (map, tile, extra) => pbr({ map, roughnessMap: rough, roughness: 1, ...extra }, tile)
const paint = (color, extra) => pbr({ color, roughness: 0.35, metalness: 0.3, ...extra })

export const M = {
  asphalt: textured(surface('#45474a', { dots: 30000, strength: 0.2, dirt: 0.2 }), 7),
  paving: textured(tiles({ columns: 4, rows: 4, hue: 35, saturation: 8, lightness: 68, variation: 9, joint: '#8d877d' }), 2.4),
  kerb: textured(surface('#b9b5ad'), 2),
  soil: textured(surface('#5a4636', { strength: 0.3 }), 2),
  base: textured(surface('#6d655c', { dirt: 0.2 }), 8),
  grass: textured(surface('#6f8a45', { dots: 40000, strength: 0.18, dirt: 0.15 }), 5),
  brick: textured(tiles({ columns: 8, rows: 24, hue: 14, saturation: 42, lightness: 45, variation: 16, joint: '#c9b9a8' }), 2),
  plaster: textured(surface('#e8e3da', { dirt: 0.07, strength: 0.06 }), 5),
  stone: textured(tiles({ columns: 3, rows: 6, hue: 35, saturation: 7, lightness: 57, variation: 8, joint: '#7d776e' }), 3),
  concrete: textured(surface('#bdb9b1', { dirt: 0.12 }), 4),
  roof: textured(surface('#77746f', { dots: 25000, strength: 0.25, dirt: 0.2 }), 5),
  wood: textured(tiles({ columns: 2, rows: 12, hue: 26, saturation: 40, lightness: 40, variation: 12, joint: '#4a3222' }), 1.6),

  glass: pbr({ color: '#2b3e4c', roughness: 0.06, metalness: 0.85, envMapIntensity: 1.6 }),
  glassLit: pbr({ color: '#d9b989', roughness: 0.15, emissive: '#ffb45c', emissiveIntensity: 0.25 }),
  frame: pbr({ color: '#2e3033', roughness: 0.45, metalness: 0.7 }),
  white: pbr({ color: '#f1eee8', roughness: 0.6 }),
  steel: pbr({ color: '#a8adb1', roughness: 0.35, metalness: 0.9 }),
  rubber: pbr({ color: '#1b1b1c', roughness: 0.95 }),
  marking: pbr({ color: '#e6e2d6', roughness: 0.7 }),
  yellow: pbr({ color: '#d9a72b', roughness: 0.65 }),
  terracotta: pbr({ color: '#b5654a' }),
  canvas: pbr({ color: '#33594e', roughness: 0.95 }),
  fabric: pbr({ color: '#d8cdb8', roughness: 0.95 }),
  bark: pbr({ color: '#5b4535', roughness: 1 }),
  skin: pbr({ color: '#c99575', roughness: 0.8 }),
  lamp: pbr({ color: '#fff1d0', emissive: '#ffd58a', emissiveIntensity: 0.9 }),
  red: paint('#a8322c'),
  blue: paint('#2d4a6b'),
  silver: paint('#b7bbbf', { metalness: 0.75 }),
  cream: paint('#e6dcc4'),
}

for (const [name, depth] of Object.entries({ brick: 3, stone: 2.5, paving: 1.5, wood: 1.5, plaster: 0.6, concrete: 0.8, roof: 2 })) {
  relief(M[name], depth)
}
