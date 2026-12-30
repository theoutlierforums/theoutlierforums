import React, { useEffect, useRef, useState } from 'react'
import { mountWorld } from './pixelWorld'
import { site } from './config'
import { Arrow } from './controls'

export function PixelField() {
  const field = useRef(null)
  const elapsed = useRef(0)
  const [fallback, setFallback] = useState(false)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setPaused(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    const canvas = field.current
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      setFallback(true)
      return
    }
    document.documentElement.dataset.motion = paused ? 'off' : 'on'
    return mountWorld(canvas, ctx, elapsed, paused)
  }, [paused])

  return <>
    <div className="landscape" role="group" aria-label="An orange-clad climber faces a black hole above a pixel mountain range.">
      {fallback && <picture>
        <source media="(max-width: 720px)" srcSet={site.smallIllustration}/>
        <img src={site.illustration} loading="lazy" alt="" />
      </picture>}
      {!fallback && <img className="climber" src="/climber.svg" alt=""/>}
      {!fallback && !paused && <button className="sky-trigger">Play a pixel effect</button>}
      <div className="wrap landscape-controls">
        <a className="scroll" href="#about"><Arrow direction="down"/>Scroll to explore</a>
        {!fallback && <button className="motion" onClick={() => setPaused(!paused)}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            <path d={paused ? 'M2 0h2v2h3v2h3v2h3v2h-3v2H7v2H4v2H2z' : 'M2 1h3v12H2zM9 1h3v12H9z'}/>
          </svg>
          {paused ? 'Play motion' : 'Pause motion'}
        </button>}
      </div>
    </div>
    <canvas className="field" ref={field} aria-hidden="true"/>
  </>
}
