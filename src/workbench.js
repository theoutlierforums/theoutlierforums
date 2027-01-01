import { colours, hash } from './landscape'

// Front view, lit by the strip above the worktop. Use the sky's indexed palette
// and integer coordinates so every edge stays on the same pixel grid.
function tools(ctx) {
  function block(x, y, w, h, tone) {
    ctx.fillStyle = colours[tone]
    ctx.fillRect(x, y, w, h)
  }
  function line(x, y, endX, endY, tone, size = 1) {
    const steps = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1)
    for (let i = 0; i <= steps; i++) {
      block(x + Math.round((endX - x) * i / steps), y + Math.round((endY - y) * i / steps), size, size, tone)
    }
  }
  function disc(x, y, radius, tone) {
    for (let j = -radius; j <= radius; j++) {
      const half = Math.round(Math.sqrt(radius * radius - j * j))
      block(x - half, y + j, half * 2 + 1, 1, tone)
    }
  }
  function casing(x, y, w, h, tone) {
    block(x, y + 1, w, h - 2, 0)
    block(x + 1, y, w - 2, h, 0)
    block(x + 1, y + 1, w - 2, h - 2, tone)
    block(x + 1, y + 1, w - 2, 1, Math.min(10, tone + 4))
    block(x + 1, y + 2, 1, h - 4, tone + 2)
    block(x + w - 3, y + 2, 2, h - 3, tone - 1)
    block(x + 2, y + h - 3, w - 4, 2, tone - 2)
  }
  return { block, line, disc, casing }
}

function workshop({ block, line, casing, disc }) {
  // Perforated tool board with a pool of light and a hanging set of drivers.
  for (let y = 6; y < 69; y++) {
    for (let x = 4; x < 164; x++) {
      const d = Math.hypot((x - 82) * .54, (y - 20) * .8)
      const tone = Math.floor(3.6 - d / 13 + hash(x, y) * .8)
      if (tone > 0) block(x, y, 1, 1, x % 4 === 0 && y % 4 === 0 ? 0 : tone)
    }
  }
  block(34, 4, 95, 3, 2)
  block(37, 7, 89, 2, 6)
  block(40, 7, 83, 1, 10)
  for (let x = 24; x < 48; x += 6) {
    block(x, 19, 1, 16, 4)
    casing(x - 2, 15, 5, 9, 4)
  }
  block(20, 23, 28, 2, 2)
  block(21, 23, 26, 1, 5)
  // Bench grain, front edge and drawer pulls.
  for (let y = 66; y < 86; y++) {
    const inset = 14 - Math.floor((y - 66) / 2)
    block(inset, y, 168 - inset * 2, 1, 3)
    for (let x = inset; x < 155; x += 7)
      block(x, y, Math.floor(hash(y, x) * 10), 1, hash(x, y) > .6 ? 4 : 2)
  }
  block(8, 86, 152, 10, 1)
  block(5, 86, 158, 3, 4)
  block(6, 86, 156, 1, 8)
  for (let x = 10; x < 150; x += 50) {
    block(x, 90, 48, 6, 2)
    block(x + 17, 92, 14, 2, 0)
    block(x + 17, 92, 14, 1, 4)
  }
  // Cables and a populated circuit board.
  line(50, 76, 75, 76, 0, 2)
  line(75, 76, 81, 70, 0, 2)
  line(81, 70, 126, 70, 0, 2)
  line(54, 76, 74, 76, 7)
  line(74, 76, 80, 70, 7)
  casing(77, 66, 29, 10, 5)
  for (let x = 81; x < 104; x += 3) block(x, 68, 1, 5, 9)
  block(83, 69, 11, 3, 0)
  block(97, 67, 4, 5, 1)
  block(102, 69, 2, 2, 10)
  // Laptop, source editor and signal trace.
  block(12, 78, 59, 2, 1)
  casing(16, 37, 52, 33, 4)
  block(19, 40, 45, 27, 0)
  block(20, 41, 43, 2, 2)
  for (let i = 0; i < 3; i++) block(21 + 2 * i, 41, 1, 1, 8 - i)
  for (let i = 0; i < 10; i++) {
    const x = 22 + i % 3 * 2
    block(x, 45 + 2 * i, 4, 1, 6)
    block(x + 5, 45 + 2 * i, 3 + Math.floor(9 * hash(i, 15)), 1, [9, 4, 7][i % 3])
  }
  for (let i = 0; i < 17; i++)
    block(45 + i, 54 + Math.round(Math.sin(i * .8) * (i < 12 ? 4 : 1)), 1, 2, 7)
  for (let i = 0; i < 8; i++) block(16 - (i >> 1), 70 + i, 52 + 2 * (i >> 1), 1, 5)
  for (let i = 0; i < 3; i++)
    for (let x = 19; x < 65; x += 4) block(x - i, 70 + 2 * i, 3, 1, 1)
  block(35, 75, 12, 2, 3)
  block(13, 78, 58, 1, 9)
  // Open notebook, pencil and loose screws.
  for (let i = 0; i < 8; i++) {
    const x = 90 - (i >> 1)
    block(x, 77 + i, 29, 1, 8)
    block(x + 14, 77 + i, 1, 1, 3)
    if (i % 2) block(x + 3, 77 + i, 8 - i % 3, 1, 4)
  }
  line(108, 83, 124, 78, 0, 2)
  line(109, 83, 124, 78, 6)
  for (const [x, y] of [[76,81],[81,79],[135,81],[143,79]]) {
    disc(x, y, 1, 1)
    block(x, y - 1, 1, 1, 9)
  }
}

function ease(t) {
  const x = Math.max(0, Math.min(1, t))
  return x * x * (3 - 2 * x)
}

function arm({ block, line, casing, disc }, time) {
  function link(x, y, u, v) {
    for (const [offset, size, tone] of [[-6,13,0],[-5,11,4],[-5,8,6],[-4,2,9],[-1,2,3]])
      line(x + offset, y + offset, u + offset, v + offset, tone, size)
  }
  function bearing(x, y, r) {
    disc(x, y, r, 0)
    disc(x, y, r - 1, 8)
    disc(x + 1, y + 1, r - 2, 4)
    disc(x, y, r - 3, 1)
    disc(x, y, r - 5, 6)
    block(x - 1, y - 1, 2, 2, 10)
  }
  block(116, 74, 39, 2, 1)
  casing(117, 65, 36, 10, 5)
  for (let i = 0; i < 5; i++) block(122 + i * 3, 69, 2, 3, 1)
  // Close on the chip before lifting it, then return it to the board.
  const cycle = time % 3.6
  const grip = ease((cycle - .22) / .4) - ease((cycle - 2.96) / .4)
  const lift = ease((cycle - .65) / .78) - ease((cycle - 2.13) / .78)
  const reach = ease((cycle - 1) / .68) - ease((cycle - 1.9) / .68)
  const wx = 91 + Math.round(14 * reach)
  const wy = 41 - Math.round(13 * lift)
  // Solve the elbow from two rigid links between the base and wrist bracket.
  const jx = wx + 14, jy = wy - 17
  const dx = jx - 134, dy = jy - 56
  const distance = Math.hypot(dx, dy)
  const along = (32 ** 2 - 40 ** 2 + distance ** 2) / (2 * distance)
  const perpendicular = Math.sqrt(32 ** 2 - along ** 2)
  const ex = 134 + Math.round((dx * along - dy * perpendicular) / distance)
  const ey = 56 + Math.round((dy * along + dx * perpendicular) / distance)
  block(146, 69, 3, 2, grip > .9 ? 10 : 4)
  casing(123, 56, 23, 10, 3)
  line(145, 60, ex + 11, ey + 7, 0, 2)
  line(ex + 11, ey + 7, ex + 5, ey - 6, 0, 2)
  link(134, 56, ex, ey)
  link(ex, ey, jx, jy)
  link(jx, jy, wx, wy)
  bearing(134, 56, 9)
  bearing(ex, ey, 10)
  bearing(jx, jy, 8)
  bearing(wx, wy, 7)
  casing(wx - 8, wy + 5, 17, 7, 5)
  for (const sign of [-1, 1]) {
    const pivot = wx - 1 + sign * 6
    const tip = pivot + sign * Math.round((1 - grip) * 5)
    const knuckle = tip + sign * 3
    line(pivot, wy + 11, knuckle, wy + 16, 0, 3)
    line(knuckle, wy + 16, tip, wy + 21, 0, 3)
    line(pivot, wy + 11, knuckle, wy + 16, 8)
    line(knuckle, wy + 16, tip, wy + 21, 8)
  }
  for (let x = wx - 3; x < wx + 4; x += 2) block(x, wy + 19, 1, 7, 9)
  block(wx - 4, wy + 20, 9, 5, 0)
  block(wx - 3, wy + 21, 6, 1, 6)
}

function sensor({ block, line, casing, disc }, time) {
  casing(88, 16, 53, 55, 6)
  casing(93, 22, 41, 22, 3)
  block(96, 25, 35, 15, 0)
  for (let i = 0; i < 10; i++) {
    const phase = i * .66 + time * 3.2
    const h = Math.round(7 + 4 * Math.sin(phase) + 2 * Math.sin(phase * 2.3))
    block(99 + i * 3, 38 - h, 2, h, h > 9 ? 9 : 6)
  }
  // Dust follows the intake flow into the vents.
  for (let i = 0; i < 9; i++) {
    const t = (time * .65 + i / 9) % 1
    const y = 48 + hash(i, 4) * 14 + Math.sin(t * 7 + i) * 3
    block(69 + Math.round(24 * t), Math.round(y), 2, 1, 3 + Math.round(5 * t))
  }
  for (let y = 48; y < 65; y += 3) block(95, y, 18, 2, 1)
  disc(125, 55, 8, 3)
  disc(124, 54, 6, 0)
  for (let blade = 0; blade < 3; blade++) {
    const angle = time * 4 + blade * Math.PI * 2 / 3
    line(123, 53, 123 + Math.round(5 * Math.cos(angle)), 53 + Math.round(5 * Math.sin(angle)), 6, 2)
  }
  block(123, 53, 3, 3, 9)
  block(131, 64, 3, 2, time % 1.2 < .28 ? 10 : 3)
  line(141, 52, 149, 59, 0, 3)
  line(149, 59, 149, 68, 0, 3)
  line(149, 68, 142, 73, 0, 3)
  line(142, 73, 106, 73, 0, 3)
}

function satellite({ block, line, casing, disc }, time) {
  casing(96, 64, 36, 8, 3)
  casing(109, 46, 10, 20, 4)
  block(88, 36, 52, 4, 6)
  const cycle = time % 3.6
  const open = ease(cycle / .9) - ease((cycle - 2.9) / .7)
  const span = 5 + Math.round(20 * open)
  for (const x of [97 - span, 131]) {
    casing(x, 24, span, 28, 6)
    for (let i = 0; i < 4; i++) {
      const cell = (span - 5) / 4
      const start = Math.round(i * cell)
      const width = Math.round((i + 1) * cell) - start - 1
      if (width < 1) continue
      for (let j = 0; j < 4; j++) {
        const glint = Math.floor((cycle - .9) * 5) === i + j
        block(x + 3 + start, 26 + j * 6, width, 5, glint ? 5 : 1)
        block(x + 3 + start, 26 + j * 6, width, 1, glint ? 10 : 4)
      }
    }
  }
  line(112, 23, 101, 10, 9)
  line(116, 23, 125, 14, 9)
  // Radio pulses travel out from the antenna after deployment.
  if (open === 1) {
    for (let i = 0; i < 3; i++) {
      const radius = 3 + Math.round(((cycle * .84 + i / 3) % 1) * 12)
      const tone = 11 - Math.floor(radius / 2)
      line(125 + radius, 14, 125 + radius, 14 - Math.round(radius * .45), tone, 2)
      line(125 + radius, 14 - Math.round(radius * .45), 125 + Math.round(radius * .45), 14 - radius, tone, 2)
    }
  }
  casing(99, 19, 30, 38, 6)
  casing(102, 25, 23, 22, 3)
  disc(113, 35, 8, 9)
  disc(113, 35, 7, 0)
  disc(113, 35, 4, 4)
  block(110, 32, 3, 3, 10)
  for (let i = 0; i < 5; i++) block(103 + i * 4, 49, 2, 3, i < Math.ceil(open * 5) ? 10 : 1)
}

const prototypes = { arm, sensor, satellite }

const runTime = 7200
const changeTime = 700
const duration = runTime + changeTime

// The desk stays put. A ragged sweep of pixels replaces one prototype with
// the next, using the same pose at the beginning and end of each action.
export function mountBench(canvas, projects, onProject, onMotion) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) {
    onMotion(false)
    return
  }
  const { width, height } = canvas
  const pen = tools(ctx)
  ctx.clearRect(0, 0, width, height)
  workshop(pen)
  const desk = ctx.getImageData(0, 0, width, height)
  function paint(index, seconds) {
    ctx.putImageData(desk, 0, 0)
    prototypes[projects[index].id](pen, seconds + 1.15)
  }

  const stills = projects.map((_, index) => {
    paint(index, 0)
    return ctx.getImageData(0, 0, width, height)
  })
  const pixels = stills.map(still => new Uint32Array(still.data.buffer))
  const mix = ctx.createImageData(width, height)
  const result = new Uint32Array(mix.data.buffer)
  const threshold = Float32Array.from(result, (_, i) =>
    .55 * Math.floor(i / width) / height + .45 * hash(i, 23))

  const root = document.documentElement
  let active = 0, elapsed = 0, last = 0
  let frame, visible = false, paused = false
  const next = index => (index + 1) % projects.length
  function select(index) {
    if (index === active) return
    active = index
    onProject(projects[index])
  }
  function draw() {
    const index = Math.floor(elapsed / duration)
    const position = elapsed % duration
    if (position < runTime) {
      select(index)
      paint(index, position / 1000)
    } else {
      const progress = ease((position - runTime) / changeTime)
      select(progress < .5 ? index : next(index))
      const from = pixels[index], to = pixels[next(index)]
      for (let i = 0; i < result.length; i++)
        result[i] = progress > threshold[i] ? to[i] : from[i]
      ctx.putImageData(mix, 0, 0)
    }
  }
  function tick(now) {
    if (now - last >= 40) {
      elapsed = (elapsed + Math.min(now - last, 120)) % (projects.length * duration)
      last = now
      draw()
    }
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    const enabled = root.dataset.motion === 'on'
    onMotion(enabled)
    if (!enabled || paused) {
      // Never leave a half-assembled prototype on the desk.
      if (elapsed % duration >= runTime) elapsed = active * duration
      draw()
    } else if (visible && !document.hidden) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  draw()
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .2
    sync()
  }, { threshold: .2 })
  observer.observe(canvas)
  const motion = new MutationObserver(sync)
  motion.observe(root, { attributeFilter: ['data-motion'] })
  document.addEventListener('visibilitychange', sync)
  return {
    pause(value) {
      paused = value
      sync()
    },
    advance() {
      elapsed = next(active) * duration
      draw()
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      motion.disconnect()
      document.removeEventListener('visibilitychange', sync)
    },
  }
}
