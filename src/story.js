import { useLayoutEffect, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function lightParagraphs() {
  const paragraphs = gsap.utils.toArray('.statements p')
  for (const paragraph of paragraphs) {
    // Ease each passage into focus around the reader's eye line.
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: paragraph, start: 'center 88%', end: 'center 18%', scrub: true,
      },
    })
    timeline.fromTo(paragraph, { '--emphasis': '0%' }, { '--emphasis': '100%', duration: .4, ease: 'sine.inOut' })
      .to(paragraph, { '--emphasis': '0%', duration: .4, ease: 'sine.inOut' }, .6)
  }
}

function turnPages() {
  const deck = document.querySelector('.deck')
  const stage = deck.querySelector('.stage')
  const cards = gsap.utils.toArray('.pillars li', deck)
  // Stay in normal document flow if zoom or text settings need more space.
  deck.classList.add('layered')
  const tooTall = cards.some(card => card.scrollHeight > card.clientHeight + 1 ||
    card.lastElementChild.scrollHeight > card.lastElementChild.clientHeight + 1)
  if (tooTall) {
    deck.classList.remove('layered')
    return
  }

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: deck,
      start: () => 'top ' + getComputedStyle(stage).top,
      end: () => '+=' + (deck.offsetHeight - stage.offsetHeight),
      scrub: true,
      invalidateOnRefresh: true,
    },
    defaults: { ease: 'sine.inOut' },
  })

  // Bring the whole stack in together. The last print leaves with the page
  // so the workbench is already coming into view as it disappears.
  timeline.fromTo(stage.querySelector('.pillars'), { yPercent: 15 }, { yPercent: 0, duration: .46 }, 0)
  cards.forEach((card, i) => {
    const direction = i % 2 ? 1 : -1
    gsap.set(card, { zIndex: cards.length - i, transformOrigin: 'center center' })
    timeline.fromTo(card, {
      rotation: direction * (i ? 4.5 : 3), yPercent: i ? 3 : 0, scale: i ? .94 : .98,
    }, { rotation: direction * 1.4, yPercent: 0, scale: 1, duration: .52 }, i)
    if (i < cards.length - 1) {
      timeline.to(card, {
        // Clear the top edge even when the viewport is much taller than a print.
        y: () => -stage.clientHeight / 2, yPercent: -72,
        xPercent: direction * 16, rotation: direction * 10, duration: .55,
      }, i + 1)
    } else {
      timeline.to(card, { rotation: 0, duration: .48 }, i + .52)
    }
  })
  return () => deck.classList.remove('layered')
}

export function useStory() {
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useLayoutEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const followSystem = () => setPaused(media.matches)
    media.addEventListener('change', followSystem)
    return () => media.removeEventListener('change', followSystem)
  }, [])

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = paused ? 'off' : 'on'
    if (paused) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', lightParagraphs)
    media.add('(prefers-reduced-motion: no-preference) and (min-height: 536px) and (min-width: 320px)', turnPages)
    let live = true
    document.fonts.ready.then(() => { if (live) ScrollTrigger.refresh() })
    return () => {
      live = false
      media.revert()
    }
  }, [paused])
  return { paused, setPaused }
}
