import { hash } from './landscape'

const { min, max, round, sin, cos, hypot, PI } = Math
const tau = 2 * PI

// Each event draws into the same brightness map as the landscape and feeds
// impulses back to the flow. No independent particles floating over the text.
export function createEffects(width, height, flow, cell) {
  let events = []
  let sequence = 0
  let pointer = null
  let previous = null
  const scale = min(1.35, width / 130)

  function pulse(x, y, kind = sequence++ % 4) {
    const seed = hash(round(x), round(y))
    const size = min(60, width * .36)
    const duration = [1.7, 1.55, 2.35, 1.85, .6][kind]
    events.push({x, y, kind, age:0, seed, size, duration})
    if (events.length > 8) events.shift()
    flow.push(x, y, kind === 4 ? 8 : 18, 12, 0, 0, kind === 3 ? 7 : 1.3, kind === 3 ? -4 : 5)
  }

  function track(point) {
    pointer = point
    if (!point) previous = null
  }

  function stir(dt, time, dot) {
    if (!pointer) return
    const x = pointer.x / cell
    const y = (pointer.y + window.scrollY) / cell
    const dx = x - (previous?.x ?? x), dy = y - (previous?.y ?? y)
    const speed = hypot(dx, dy)
    const drag = pointer.down
    const radius = (drag ? 12 : 7.5) * scale
    const intensity = pointer.control ? .54 : 1
    const steps = min(64, Math.ceil(speed / (radius * .35)))
    if (speed < 1.3 * width) {
      for (let n = 0; n < steps; n++) {
        const px = x - dx * n / steps, py = y - dy * n / steps
        const carry = .45 / steps
        flow.push(px, py, radius * 1.95, 0, dx * carry, dy * carry, .45, -.36)
        flow.push(px, py, radius, 11 * intensity)
      }
    }
    const idle = speed < .08 ? (previous?.idle || 0) + dt : 0
    const charge = drag ? 1 : max(0, 1 - idle * 1.5)
    const drive = min(2, dt * 50)
    flow.push(x, y, radius * 2.3, 0, 0, 0, (drag ? 1.25 : .44) * drive, -.21 * drive)
    flow.push(x, y, radius * (.57 + .43 * charge), intensity * (7 + 4 * charge))
    // Two orbiting motes remain around a resting pointer.
    for (let i = 0; i < 2; i++) {
      const a = time * (drag ? 6 : 2.35) + i * PI
      const r = radius * (1.08 + .12 * sin(time * 3))
      const px = x + cos(a) * r
      const py = y + sin(a) * r * .52 - cos(a) * r * .28
      dot(px, py, 11 * intensity)
      dot(px + sin(a), py - cos(a), 8 * intensity)
      if (drag) flow.push(px, py, 3, 8, -sin(a), cos(a))
    }
    previous = {x, y, idle}
  }

  function draw(dt, time, scene) {
    function dot(x, y, heat) {
      const col = round(x), row = round(y)
      if (col < 0 || row < 0 || col >= width || row >= height) return
      const i = row * width + col
      scene[i] = max(scene[i], heat)
    }
    stir(dt, time, dot)
    for (const event of events) {
      event.age += dt
      const {x, y, seed, size, duration, kind} = event
      const p = min(1, event.age / duration)
      const fade = 1 - p * p
      const reach = size * (1 - (1 - p) ** 3)
      if (kind === 0) {
        // A pair of inclined orbital fronts intersect and break into sparks.
        for (let arm = -1; arm <= 1; arm += 2) {
          const r = reach * (1 + arm * .18)
          for (let i = 0; i < 320; i++) {
            const angle = i * tau / 320
            if (hash(i, arm) < p * .82) continue
            const px = x + cos(angle) * r
            const py = y + (sin(angle) * .54 + arm * cos(angle) * .38) * r
            const heat = 9 + sin(angle * 3 + p * 12) * 3
            dot(px, py, heat * fade)
            if (i % 12 === 0) flow.push(px, py, 2.4, 5 * fade, cos(angle) * .34, sin(angle) * .3)
          }
        }
      } else if (kind === 1) {
        // A comet breaks into three streams and curves towards the open edge.
        const side = x < width / 2 ? 1 : -1
        const travel = max(width - x, x) + 18
        for (let i = -1; i <= 1; i++) {
          const t = p * (1 - .13 * Math.abs(i))
          const px = x + side * travel * t ** 1.38
          const py = y + (i * .33 * t - .47 * sin(t * PI) + (seed - .5) * t) * size
          flow.push(px, py, i === 0 ? 6 : 3.7, 11, side * .55, -.12, i * .6)
          dot(px, py, 12)
          for (let s = 0; s < 16; s++) {
            dot(px - side * s, py + sin(s * 4 + p * 12) * s * .25, 9 - s * .45)
          }
        }
      } else if (kind === 2) {
        // A constellation traces itself between seven newly ignited stars.
        let lastX = x, lastY = y
        for (let i = 0; i < 7; i++) {
          const progress = min(1, p * 14 - i)
          if (progress <= 0) break
          const angle = seed * tau + i * .92 + p * .26
          const r = size * (.3 + .55 * hash(i, 27))
          const sx = x + cos(angle) * r
          const sy = y + sin(angle) * r * .72
          const length = hypot(sx - lastX, sy - lastY)
          for (let k = 0; k < length * progress; k += .72) {
            dot(lastX + (sx - lastX) * k / length, lastY + (sy - lastY) * k / length, 7 * fade)
          }
          if (progress === 1) {
            for (let j = -3; j <= 3; j++) {
              const light = (12 - Math.abs(j) * 2.7 + sin(i + p * 16)) * fade
              dot(sx + j, sy, light)
              dot(sx, sy + j, light)
            }
            flow.push(sx, sy, 3.5, 6 * fade)
          }
          lastX = sx
          lastY = sy
        }
      } else if (kind === 3) {
        // A spiral pulls embers in, then casts them out along three arms.
        const turn = p * tau
        for (let i = 0; i < 240; i++) {
          const t = i / 240
          const angle = turn + i % 3 * tau / 3 - t * 4.6
          const r = size * (t + .05) * (.22 + .78 * sin(p * PI)) + hash(i, 5) * 3
          const px = x + r * cos(angle)
          const py = y + r * (sin(angle) * .66 - cos(angle) * .25)
          dot(px, py, (11 - t * 5) * fade)
          if (i % 10 === 0) flow.push(px, py, 3, 6 * fade, -.28 * sin(angle), .28 * cos(angle))
        }
      } else {
        // A compact acknowledgment for controls and keyboard activation.
        for (let i = 0; i < 18; i++) {
          const a = i * tau / 18
          const r = (1 - (1 - p) ** 3) * (4 + hash(i, 14) * 11)
          dot(x + r * cos(a), y + r * sin(a), fade * 10)
        }
      }
    }
    events = events.filter(e => e.age < e.duration)
  }
  return { pulse, track, draw }
}
