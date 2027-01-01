import React, { useEffect, useRef, useState } from 'react'
import { site } from './config'
import { sections } from './content'

export function Arrow({ direction = 'out' }) {
  return <svg aria-hidden="true" className={'arrow ' + direction} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 19 19 5M6 5h13v13" />
  </svg>
}

export function Brand() {
  return <a className="brand" href="#home" aria-label="The Outlier Forums home">
    <img src={site.logo} alt="" width="452" height="106" />
  </a>
}

export function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  const header = useRef(null)
  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (!header.current.contains(event.target)) setOpen(false)
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return <header ref={header} onClick={event => {
    if (event.target.closest('a')) setOpen(false)
  }}>
    <div className="wrap header-row">
      <Brand />
      <button ref={toggle} type="button" className="menu-button" aria-label={open ? 'Close menu' : 'Open menu'}
        aria-controls="main-links" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span/><span/>
      </button>
      <nav id="main-links" className={open ? 'open' : ''} aria-label="Main">
        {Object.entries(sections).map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}
        <JoinLink className="header-btn">Join Us</JoinLink>
      </nav>
      <a className="btn primary apply-link" href="#apply">Apply now <Arrow direction="down"/></a>
    </div>
  </header>
}

export function JoinLink({ className = 'btn primary ts-button', children }) {
  if (!site.communityForm) {
    return <a className={className} href="#community">{children} <Arrow/></a>
  }
  return <Destination href={site.communityForm} name="Community sign-up" className={className}>
    {children} <Arrow/>
  </Destination>
}

// Use native links for configured destinations. In preview, never open an unrelated form.
export function Destination({ href, name, children, disabled = false, className = 'btn primary' }) {
  const dialog = useRef(null)
  if (href && !disabled) {
    return <a href={href} className={className} target={href.startsWith('mailto:') ? undefined : '_blank'}
      rel="noopener noreferrer">{children}</a>
  }
  return <>
    <button type="button" disabled={disabled} className={className} aria-haspopup="dialog"
      onClick={() => dialog.current.showModal()}>{children}</button>
    <dialog ref={dialog} aria-label={name} onClick={e => {
      if (e.target === dialog.current) dialog.current.close()
    }}>
      <div>
        <h3>{name}</h3>
        <p>This link isn’t available yet. Please check back later.</p>
        <form method="dialog"><button className="btn primary">Close</button></form>
      </div>
    </dialog>
  </>
}
