// Heat and velocity live in page coordinates. A wake stays where it was drawn.
const { floor, ceil, min, max, hypot, abs } = Math

function sample(grid, i, stride, fx, fy) {
  return (grid[i] * (1 - fx) + grid[i + 1] * fx) * (1 - fy) +
    (grid[i + stride] * (1 - fx) + grid[i + stride + 1] * fx) * fy
}

export function createFlow(width, height) {
  const grid = () => new Float32Array(width * height)
  let heat = grid(), vx = grid(), vy = grid()
  let nextHeat = grid(), nextX = grid(), nextY = grid()
  let left = width, top = height, right = 0, bottom = 0

  // Deposit both momentum and light. Negative spin reverses the vortex.
  function push(cx, cy, radius, power, dx = 0, dy = 0, spin = 0, spread = 0) {
    const x0 = max(1, floor(cx - radius)), x1 = min(width - 2, ceil(cx + radius))
    const y0 = max(1, floor(cy - radius)), y1 = min(height - 2, ceil(cy + radius))
    if (x1 < x0 || y1 < y0) return
    left = min(left, x0)
    right = max(right, x1)
    top = min(top, y0)
    bottom = max(bottom, y1)
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const rx = (x - cx) / radius, ry = (y - cy) / radius
        const d = rx * rx + ry * ry
        if (d >= 1) continue
        const i = y * width + x
        const force = (1 - d) ** 2
        vx[i] = max(-4, min(4, vx[i] + (dx - ry * spin + rx * spread) * force))
        vy[i] = max(-4, min(4, vy[i] + (dy + rx * spin + ry * spread) * force))
        heat[i] = max(heat[i], power * force)
      }
    }
  }

  // Backtrace the flow and interpolate neighbouring cells in the active region.
  function advance(seconds) {
    if (left > right) return
    const dt = min(2, seconds * 45)
    const friction = .91 ** dt
    const cooling = .963 ** dt
    let l = width, r = 0, t = height, b = 0
    const x0 = max(1, left - 2), x1 = min(width - 2, right + 2)
    const y0 = max(1, top - 2), y1 = min(height - 2, bottom + 2)
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * width + x
        const u = vx[i], v = vy[i]
        const px = max(0, min(width - 1.001, x - u * dt))
        const py = max(0, min(height - 1.001, y - v * dt))
        const ix = floor(px), iy = floor(py), j = iy * width + ix
        const fx = px - ix, fy = py - iy
        const energy = sample(heat, j, width, fx, fy)
        const glow = (energy * .88 + .03 * (heat[i-1] + heat[i+1] + heat[i-width] + heat[i+width])) * cooling
        const a = (sample(vx, j, width, fx, fy) * .75 + u * .25) * friction
        const c = (sample(vy, j, width, fx, fy) * .75 + v * .25 - glow * .0018 * dt) * friction
        if (glow < .18 && abs(a) + abs(c) < .025) {
          nextHeat[i] = nextX[i] = nextY[i] = heat[i] = vx[i] = vy[i] = 0
        } else {
          nextHeat[i] = glow
          nextX[i] = a
          nextY[i] = c
          l = min(l, x)
          r = max(r, x)
          t = min(t, y)
          b = max(b, y)
        }
      }
    }
    left = l
    right = r
    top = t
    bottom = b
    ;[heat, nextHeat] = [nextHeat, heat]
    ;[vx, nextX] = [nextX, vx]
    ;[vy, nextY] = [nextY, vy]
  }

  // Displace the sky, dust and currents. Dragging through a lit stripe
  // transfers some of its energy into the wake.
  function mix(scene, output, first, end) {
    for (let y = max(first, top); y < min(end, bottom + 1); y++) {
      for (let x = left; x <= right; x++) {
        const i = y * width + x
        const u = vx[i], v = vy[i]
        if (!u && !v && !heat[i]) continue
        const speed = min(1, hypot(u, v))
        const sx = max(0, min(width - 1, Math.round(x - u * 4)))
        const sy = max(0, min(height - 1, Math.round(y - v * 4)))
        const incoming = scene[sy * width + sx]
        const n = scene[i] + (incoming - scene[i]) * speed
        heat[i] = max(heat[i], incoming * speed * .8)
        const grain = (((i * 16807) ^ (i >>> 3)) & 255) / 255 - .5
        output[i] = max(n + heat[i] * .34, heat[i]) + grain * min(2.4, heat[i] * .42)
      }
    }
  }

  return { push, advance, mix }
}
