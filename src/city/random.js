// "Seeded" randomness: the city looks the same on every reload.
let seed = 7
export function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export const between = (min, max) => min + random() * (max - min)
export const pick = (list) => list[Math.floor(random() * list.length)]
