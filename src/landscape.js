// A low resolution, indexed colour sky. Each sample becomes one square on screen.
export const colours = ['#060606','#1a0e0c','#39130c','#6c1d0b','#ac2d09','#e63c05','#ff5705','#ff7b2a','#ffaa64','#ffd5a2','#fff0ce']
const { sin, cos, hypot, abs, floor, max, min } = Math
const clamp = (v, high = 1) => max(0, min(v, high))

export function hash(x, y) {
  let n = Math.imul(x, 843793) ^ Math.imul(y, 3145537)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

function noise(x, seed) {
  const i = floor(x)
  return (hash(i, seed) - .5) * (1 - x + i) + (hash(i + 1, seed) - .5) * (x - i)
}

// Offset ridgelines at several scales for an irregular alpine horizon.
function roughness(x, seed) {
  return noise(x * 6, seed) * .135 + noise(x * 21, seed) * .055 + noise(x * 54, seed) * .027
}

function mountains(x, y, grain) {
  let colour = -1
  for (let layer = 0; layer < 3; layer++) {
    const ridge = .73 + layer * .085 - .09 * sin(abs(x) * 3 + layer * 2) + roughness(x, 17 + layer)
    const d = y - ridge
    if (d < 0) continue
    const facet = roughness(x + (x > 0 ? -d : d) * .75, 34 + layer)
    const light = clamp(1 - d * 7 + facet * 9 + (grain - .6) * .55)
    colour = floor((1 + light * 4.4) * (1 - layer * .36))
  }
  const side = abs(x)
  const ridge = .645 + side * .51 + roughness(x, 59) * min(1, side * 6)
  if (y < ridge) return colour
  const d = y - ridge
  const crease = sin(x * 55 + (x < 0 ? 36 : -31) * d + noise(x * 19, 4) * 5)
  const light = (x < 0 ? .24 : -.07) + crease * .32 + (grain - .5) * .67
  return floor(clamp((light + .7 - d * 3.5) * (1.05 - side * .9)) * 9)
}

function skyCell(x, y, grain) {
  const radius = .286
  const distance = hypot(x, y) - radius
  const angle = Math.atan2(y, x)
  // A tilted stream crosses the event horizon and spreads out into the star field.
  const mid = y + x * .162 - .013 - .041 * cos(x * 2.7)
  const disk = abs(mid) / (.035 + abs(x) * .06)
  const edge = abs(distance) / (distance < 0 ? .018 : .055)
  const halo = distance > 0 ? 3.1 * Math.exp(-distance * 4.9) : 0
  const haze = y > .1 && distance > 0 ? 4.4 * Math.exp(-abs(y - .35) * 7 - abs(x) * .92) : 0
  const star = distance > .05 && grain > .995 ? 4 + (grain - .995) * 1180 : 0
  const rim = 10.8 * Math.exp(-edge * .87)
  const flow = 11.2 * Math.exp(-disk * .83) / (1 + abs(x) * .45)
  const base = max(halo, haze, star, rim, flow)
  const phase = flow > rim ? x * 13 + mid * 59 : angle * 5 + distance * 75
  return {
    base, phase, grain,
    intensity: clamp(max(flow, rim, haze) / 4),
    stripes: flow > rim ? mid * 235 : distance * 240,
  }
}

export function createLandscape(width, height, centre = .5, size = height) {
  const sky = []
  const data = new Uint8Array(width * height)
  for (let i = 0; i < data.length; i++) {
    const col = i % width
    const row = floor(i / width)
    const x = (col + .5 - width * centre) / size
    const y = (row + .5 - (height - size) * .5) / size
    const grain = hash(col, row)
    const ground = mountains(x, y, grain)
    if (ground >= 0) data[i] = ground
    else {
      const cell = skyCell(x, y - .37, grain)
      if (cell.base > .15) sky.push({ i, ...cell })
    }
  }
  return time => {
    for (const { i, base, grain, phase, intensity, stripes } of sky) {
      const current = sin(phase - time * 2.6) + .9 * sin(phase * .39 + stripes + time * 1.7)
      const spark = sin(phase + grain * 194 + time * 3.6)
      const heat = base + (grain - .6) * 2.1 + spark * .55 + intensity * current
      data[i] = floor(clamp(heat, 10))
    }
    return data
  }
}
