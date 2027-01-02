import { colours, createLandscape, hash } from './landscape'
import { createFlow } from './flow'
import { createEffects } from './effects'

const { floor, ceil, min, max, round, sin, cos } = Math
const palette = colours.map(hex => parseInt(hex.slice(1), 16))

// Protect the actual lines of type instead of blocking the cursor for a whole section.
function readability(width, height, cell) {
  const opacity = new Float32Array(width * height).fill(1)
  const walker = document.createTreeWalker(document.querySelector('#home'), NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (!node.data.trim() || node.parentElement.closest('header, dialog, .landscape, .actions, .deck, #fellowship')) continue
    range.selectNodeContents(node)
    for (const box of range.getClientRects()) {
      const x0 = floor(box.left / cell), x1 = ceil(box.right / cell)
      const y0 = floor((box.top + scrollY) / cell), y1 = ceil((box.bottom + scrollY) / cell)
      for (let y = max(0, y0 - 4); y <= min(height - 1, y1 + 4); y++) {
        for (let x = max(0, x0 - 4); x <= min(width - 1, x1 + 4); x++) {
          const distance = max(0, x0 - x, x - x1, y0 - y, y - y1)
          const i = y * width + x
          opacity[i] = min(opacity[i], .28 + distance * .18)
        }
      }
    }
  }
  return opacity
}

function pageGeometry(cell) {
  const box = selector => {
    const bounds = document.querySelector(selector).getBoundingClientRect()
    return { y: (bounds.top + scrollY) / cell, h: bounds.height / cell }
  }
  const hero = box('.landscape')
  const deck = box('.deck')
  const projects = box('#projects')
  const checklist = box('#apply')
  const community = box('#community')
  const footer = box('footer')
  const amplitude = min(12, 46 / cell)
  return {
    start: round(hero.y),
    rows: round(hero.h),
    quietStart: checklist.y,
    streams: [
      [deck.y, amplitude, .64, 1],
      [projects.y, amplitude, .46, -1],
      [community.y + amplitude * .2, amplitude, .58, 1],
      [footer.y - amplitude * 1.35, amplitude, .88, -1],
    ],
  }
}

// Multiple strands trace an orbit in the spaces between groups of content.
function current(scene, width, height, stream, time) {
  const [middle, amplitude, strength, direction] = stream
  const phase = time * direction * .82
  for (let x = 0; x < width; x++) {
    const u = x / width
    const wave = u * 7 - phase
    const y = middle + amplitude * .55 * sin(wave + middle)
    const energy = .65 + .35 * cos(wave * 1.7)
    for (let j = 0; j < 11; j++) {
      const spread = sin(wave * .75 + j * .18) * amplitude * .52
      const dust = hash(x, j) - .5
      const row = round(y + spread + dust * (j < 3 ? 1.4 : amplitude * 1.4))
      if (row < 0 || row >= height) continue
      const i = row * width + x
      const light = (j === 0 ? 9 : 6 * hash(x + 3, j) + 1) * strength
      scene[i] = max(scene[i], light * energy * (.76 + .24 * sin(x * .4 - phase * 5 + j)))
    }
  }
}

function buildWorld(canvas, ctx) {
  const cell = max(innerWidth <= 720 ? 4 : 5, round(innerWidth / 255))
  const width = ceil(document.documentElement.clientWidth / cell)
  const rows = ceil(innerHeight / cell) + 4
  const height = ceil(document.getElementById('home').offsetHeight / cell) + rows
  const {start, rows: skyRows, quietStart, streams} = pageGeometry(cell)
  const sky = document.querySelector('.landscape')
  const centre = parseFloat(getComputedStyle(sky).getPropertyValue('--summit')) / 100
  const size = Math.min(skyRows, width * (centre === .5 ? 1.2 : .64))
  sky.style.setProperty('--scene-size', size * cell + 'px')
  const landscape = createLandscape(width, skyRows, centre, size)
  // Keep the interactive landscape continuous, with deep shadow behind the type.
  const exposure = Float32Array.from({ length: width }, (_, x) =>
    centre === .5 ? 1 : min(1, max(.06, (x / width - .34) / .28)))
  const flow = createFlow(width, height)
  const effects = createEffects(width, height, flow, cell)
  const scene = new Float32Array(width * height)
  const output = new Float32Array(width * height)
  const opacity = readability(width, height, cell)
  const pixels = ctx.createImageData(width, rows)
  const rgba = pixels.data
  canvas.width = width
  canvas.height = rows
  canvas.style.width = width * cell + 'px'
  canvas.style.height = rows * cell + 'px'
  canvas.style.setProperty('--cell', cell + 'px')
  const dust = []
  for (let i = 0; i < width * height / 410; i++) {
    const y = hash(i, 91) * height
    // Keep the streams at section breaks, with fewer specks around the form and closing copy.
    if (y >= quietStart && i % 4 !== 0) continue
    dust.push({x: hash(i, 31) * width, y, phase: hash(i, 46) * 6.28})
  }

  let previousOffset
  function render(time, dt) {
    const top = max(0, min(height - rows, floor(scrollY / cell) - 1))
    const offset = top * cell - scrollY
    if (offset !== previousOffset) canvas.style.transform = 'translateY(' + offset + 'px)'
    previousOffset = offset
    const bottom = top + rows
    const first = max(0, top - 20), end = min(height, bottom + 20)
    scene.fill(0, first * width, end * width)
    for (const speck of dust) {
      if (speck.y < first || speck.y >= end) continue
      const x = floor((speck.x + time * .85) % width)
      const y = floor(speck.y + sin(time * 1.25 + speck.phase) * 1.75)
      scene[y * width + x] = 2.7 + 1.9 * sin(time * 1.35 + speck.phase * 4)
    }
    if (first < start + skyRows && end > start) {
      const pixels = landscape(time)
      for (let i = 0; i < pixels.length; i++) {
        scene[start * width + i] = pixels[i] * exposure[i % width]
      }
    }
    for (const stream of streams) {
      if (stream[0] > first - 24 && stream[0] < end + 24) current(scene, width, height, stream, time)
    }
    flow.advance(dt)
    effects.draw(dt, time, scene)
    output.set(scene.subarray(top * width, bottom * width), top * width)
    flow.mix(scene, output, top, bottom)

    for (let i = top * width, p = 0; i < bottom * width; i++, p += 4) {
      const level = min(10, floor(output[i]))
      if (level <= 0) {
        rgba[p + 3] = 0
        continue
      }
      const rgb = palette[level]
      rgba[p] = rgb >> 16
      rgba[p+1] = (rgb >> 8) & 255
      rgba[p+2] = rgb & 255
      const inSky = i >= start * width && i < (start + skyRows) * width
      rgba[p+3] = (inSky ? 255 : min(255, level * 52)) * opacity[i]
    }
    ctx.putImageData(pixels, 0, 0)
  }
  return {render, effects, cell}
}

export function mountWorld(canvas, ctx, clock, paused) {
  let world
  let frame
  let last = performance.now()
  let activeUntil = last + 1200
  let point = null
  let press = null
  let dirty = true
  const life = new AbortController()
  const listen = (name, listener) => window.addEventListener(name, listener, {
    passive: true, signal: life.signal
  })

  function tick(now) {
    const elapsed = now - last
    if (dirty || elapsed >= (now < activeUntil ? 15 : 32)) {
      const dt = paused ? 0 : max(0, min(.05, elapsed / 1000))
      clock.current += dt
      world.render(clock.current, dt)
      dirty = false
      last = now
    }
    if (!paused) frame = requestAnimationFrame(tick)
  }
  function resize() {
    cancelAnimationFrame(frame)
    world = buildWorld(canvas, ctx)
    world.effects.track(point)
    dirty = true
    tick(performance.now())
  }
  const observer = new ResizeObserver(resize)
  observer.observe(document.getElementById('home'))
  observer.observe(document.querySelector('.landscape'))
  listen('resize', resize)
  listen('scroll', () => {
    activeUntil = performance.now() + 1200
    if (dirty) return
    dirty = true
    if (paused) frame = requestAnimationFrame(tick)
  })

  if (!paused) {
    const targets = 'button, a, input, label, dialog'
    function track(e) {
      if (!e.isPrimary) return
      activeUntil = performance.now() + 1800
      const control = e.target.closest(targets)
      if (control?.classList.contains('btn')) {
        const bounds = control.getBoundingClientRect()
        control.style.setProperty('--pointer', round(e.clientX - bounds.left) + 'px')
      }
      point = { x:e.clientX, y:e.clientY, down:!!(e.buttons & 1) && !control, control:!!control }
      world.effects.track(point)
    }
    function clear() {
      press = point = null
      world.effects.track(null)
    }
    listen('pointermove', track)
    listen('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return
      track(e)
      press = { x:e.pageX, y:e.pageY }
    })
    listen('pointerup', e => {
      if (!e.isPrimary || e.button !== 0) return
      if (press && Math.hypot(e.pageX - press.x, e.pageY - press.y) < 9 && !e.target.closest(targets)) {
        world.effects.pulse(e.pageX / world.cell, e.pageY / world.cell)
      }
      press = null
      if (e.pointerType === 'touch') clear()
      else track(e)
    })
    listen('pointercancel', clear)
    listen('pointerout', e => { if (!e.relatedTarget) clear() })
    listen('blur', clear)
    listen('click', e => {
      const action = e.target.closest('input, button, a')
      if (!action || action.closest('dialog, .motion')) return
      activeUntil = performance.now() + 1800
      const r = action.getBoundingClientRect()
      const keyboard = !e.detail || action.matches('input')
      const x = keyboard ? r.left + r.width / 2 : e.clientX
      const y = keyboard ? r.top + r.height / 2 : e.clientY
      if (action.matches('.sky-trigger')) {
        world.effects.pulse(x / world.cell, (y + scrollY) / world.cell)
      } else {
        world.effects.pulse(x / world.cell, (y + scrollY) / world.cell, 4)
      }
    })
  }
  resize()
  return () => {
    life.abort()
    observer.disconnect()
    cancelAnimationFrame(frame)
  }
}
