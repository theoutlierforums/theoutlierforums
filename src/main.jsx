import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { site } from './config'
import { criteria, partnerships, pillars } from './content'
import { Arrow, Brand, Destination, Header, JoinLink } from './controls'
import { PixelField } from './PixelField'
import './style.css'

function Hero() {
  return <section className="hero" aria-labelledby="title">
    <div className="wrap hero-inner">
      <h1 id="title">The Outlier<br/>Forums<span>.</span></h1>
      <div className="intro">
        <p className="slogan">Nurture our nation’s <strong>risk appetite.</strong></p>
        <p className="summary">A community for unconventional thinkers, independent builders and young innovators willing to experiment, take risks and build beyond convention.</p>
        <div className="actions">
          <JoinLink>Join the Community</JoinLink>
          <a className="btn secondary" href="#fellowship">Apply for Fellowship <Arrow direction="right" /></a>
        </div>
      </div>
    </div>
    <PixelField/>
  </section>
}

const symbols = {
  Connect: 'M1 6h1V4h2V3h4v1h1v2H8V5H4v1H3v4h1v1h4v-1h1v2H8v1H4v-1H2v-2H1z M15 6h-1V4h-2V3H8v1H7v2h1V5h4v1h1v4h-1v1H8v-1H7v2h1v1h4v-1h2v-2h1z M5 7h6v2H5z',
  Create: 'M7 0h2v4h1v2h2v1h4v2h-4v1h-2v2H9v4H7v-4H6v-2H4V9H0V7h4V6h2V4h1z M1 1h2v2H1z M13 1h2v2h-2z M1 13h2v2H1z M13 13h2v2h-2z',
  Build: 'M6 1h4v1h2v1h2v1h2v8h-2v1h-2v1h-2v1H6v-1H4v-1H2v-1H0V4h2V3h2V2h2z M2 6v5h2v1h2v1h1V8H6V7H4V6z M14 6v5h-2v1h-2v1H9V8h1V7h2V6z',
}

function About() {
  return <section id="about" className="wrap section">
    <div>
      <h2>What We Do</h2>
      <h3>We bring unconventional thinkers and builders together.</h3>
      <p>A space to collaborate, experiment and turn ambitious ideas into working projects.</p>
    </div>
    <dl className="pillars">
      {pillars.map(([title, text]) => <div key={title}>
        <dt>
          <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" fillRule="evenodd"><path d={symbols[title]}/></svg>
          {title}
        </dt>
        <dd>{text}</dd>
      </div>)}
    </dl>
  </section>
}

function Checklist() {
  const [selected, setSelected] = useState(() => criteria.map(() => false))
  const count = selected.filter(Boolean).length
  return <div className="checklist" data-ready={count === criteria.length}>
    <div className="progress">
      <h4 id="eligibility">Eligibility checklist</h4>
      <span role="status"><span key={count}>{count} / {criteria.length} checked</span></span>
    </div>
    <div className="meter" aria-hidden="true">
      {criteria.map((line, i) => <span key={line} className={i < count ? 'filled' : ''}/>)}
    </div>
    <div role="group" aria-labelledby="eligibility">
      {criteria.map((line, i) => <label key={line}>
        <input type="checkbox" checked={selected[i]} onChange={() =>
          setSelected(current => current.map((value, j) => i === j ? !value : value))} />
        {line}
      </label>)}
    </div>
    <div className="apply">
      <Destination href={site.fellowshipForm} name="Fellowship application" disabled={count !== criteria.length}>
        Apply Now <Arrow/>
      </Destination>
      <small>Meeting the criteria does not guarantee selection.</small>
    </div>
  </div>
}

function Fellowship() {
  return <section id="fellowship" className="band">
    <div className="wrap split section">
      <div>
        <h2>Outlier Fellowship</h2>
        <h3>Have an ambitious project? <em>Let’s back it.</em></h3>
        <p>We offer financial assistance and development opportunities to selected individuals and teams building technically ambitious projects.</p>
        <h4>Supporting evidence</h4>
        <p>You can share prototypes, CAD models, simulations, code repositories, research, technical documentation or previous projects.</p>
      </div>
      <Checklist />
    </div>
  </section>
}

function Community() {
  return <section id="community" className="community">
    <img src={site.communityIllustration} alt="" loading="lazy" width="1984" height="793"/>
    <div className="wrap section">
      <h2>Join the Community</h2>
      <h3>Find your people.<br/>Build something extraordinary.</h3>
      <p>Connect with independent builders, engineers and unconventional thinkers.</p>
      <Destination href={site.communityForm} name="Community sign-up">Join the Community <Arrow/></Destination>
      <small>Look for Discord access in the form’s confirmation message.</small>
    </div>
  </section>
}

function Partnerships() {
  return <section id="partnerships" className="wrap section split">
    <div>
      <h2>Partnerships</h2>
      <h3>Back ideas.<br/>Enable possibilities.</h3>
      <p>Help ambitious projects get the funding, expertise and resources they need.</p>
      <Destination href={site.partnershipEnquiry} name="Partnership enquiry">Let’s Collaborate <Arrow/></Destination>
    </div>
    <dl className="rows">
      {partnerships.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
    </dl>
  </section>
}

function Footer() {
  return <footer className="band">
    <div className="wrap">
      <div className="footer-top">
        <div><Brand/><p>We nurture our nation’s risk appetite by nurturing the people willing to take risks.</p></div>
        <div className="links">
          <Destination href={site.contactEmail && 'mailto:' + site.contactEmail} name="Contact email" className="text-link">{site.contactEmail || 'Email'} <Arrow/></Destination>
          <Destination href={site.linkedin} name="LinkedIn" className="text-link">LinkedIn <Arrow/></Destination>
          <Destination href={site.instagram} name="Instagram" className="text-link">Instagram <Arrow/></Destination>
        </div>
      </div>
      <div className="footer-bottom">
        <small>© {new Date().getFullYear()} The Outlier Forums</small>
        <a href="#home">Back to top <Arrow direction="up" /></a>
      </div>
    </div>
  </footer>
}

function App() {
  return <div id="home">
    <a className="skip" href="#main">Skip to content</a>
    <Header />
    <main id="main">
      <Hero />
      <About />
      <Fellowship />
      <Community />
      <Partnerships />
    </main>
    <Footer />
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
