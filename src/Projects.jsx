import React, { useEffect, useRef, useState } from 'react'
import { projects } from './content'
import { mountBench } from './workbench'

export function Projects() {
  const [project, choose] = useState(projects[0])
  const [motion, setMotion] = useState(true)
  const [paused, setPaused] = useState(false)
  const canvas = useRef(null)
  const bench = useRef(null)
  useEffect(() => {
    bench.current = mountBench(canvas.current, projects, choose, setMotion)
    return () => bench.current?.destroy()
  }, [])
  function toggle() {
    if (!motion) {
      if (bench.current) bench.current.advance()
      else choose(projects[(projects.indexOf(project) + 1) % projects.length])
      return
    }
    bench.current.pause(!paused)
    setPaused(!paused)
  }

  return <section id="projects" className="wrap section" aria-labelledby="ideas">
    <div className="ideas">
      <div className="ideas-header">
        <h2 id="ideas">Project ideas</h2>
        <button className="bench-control" type="button" onClick={toggle}
          aria-label={!motion ? 'Next project' : paused ? 'Resume project animations' : 'Pause project animations'}>
          <svg width="12" height="12" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            <path d={!motion ? 'M1 1l9 6-9 6zM11 1h2v12h-2z' : paused ? 'M2 0l11 7-11 7z' : 'M2 1h3v12H2zM9 1h3v12H9z'}/>
          </svg>
          {!motion ? 'Next project' : paused ? 'Resume' : 'Pause'}
        </button>
      </div>
      <h3>What could you build?</h3>
    </div>
    <div className="bench">
      <canvas ref={canvas} width="168" height="100" role="img"
        aria-label={project.name + ' prototype on a workbench beside a laptop and sketchbook'}/>
      <img src="/on-my-desk.svg" alt="It works. On my desk." width="372" height="226" />
    </div>
    <div className="experiment" aria-live={motion ? 'off' : 'polite'} aria-atomic="true">
      {projects.map(item => <div key={item.id} aria-hidden={item !== project}>
        <h4>{item.question}</h4>
        <p>{item.test}</p>
      </div>)}
    </div>
  </section>
}
