import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { site } from './config'
import { criteria, partnerships, pillars } from './content'
import { Arrow, Brand, Destination, Header, JoinLink } from './controls'
import { PixelField } from './PixelField'
import { Projects } from './Projects'
import { useStory } from './story'
import './style.css'

function Hero({ motion }) {
  return <section className="hero" aria-labelledby="title">
    <div className="wrap hero-inner">
      <h1 id="title">The Outlier<br/>Forums<span>.</span></h1>
      <div className="intro">
        <p className="slogan">Nurture our nation’s <strong>risk appetite.</strong></p>
        <p className="summary">A fellowship and community for independent builders. We fund selected individuals and teams working on ambitious technical projects.</p>
        <div className="actions">
          <a className="btn primary ts-button" href="#fellowship">Explore the Fellowship <Arrow direction="right" /></a>
          <JoinLink className="btn secondary">Join the Community</JoinLink>
        </div>
      </div>
    </div>
    <PixelField {...motion}/>
  </section>
}

const symbols = {
  Connect: 'M1 6h1V4h2V3h4v1h1v2H8V5H4v1H3v4h1v1h4v-1h1v2H8v1H4v-1H2v-2H1z M15 6h-1V4h-2V3H8v1H7v2h1V5h4v1h1v4h-1v1H8v-1H7v2h1v1h4v-1h2v-2h1z M5 7h6v2H5z',
  Create: 'M7 0h2v4h1v2h2v1h4v2h-4v1h-2v2H9v4H7v-4H6v-2H4V9H0V7h4V6h2V4h1z M1 1h2v2H1z M13 1h2v2h-2z M1 13h2v2H1z M13 13h2v2h-2z',
  Build: 'M6 1h4v1h2v1h2v1h2v8h-2v1h-2v1h-2v1H6v-1H4v-1H2v-1H0V4h2V3h2V2h2z M2 6v5h2v1h2v1h1V8H6V7H4V6z M14 6v5h-2v1h-2v1H9V8h1V7h2V6z',
}

function Manifesto() {
  return <section id="about" aria-labelledby="about-title">
    <div className="wrap manifesto">
      <h2 id="about-title">What We Do</h2>
      <div className="statements">
        <p>Find people who want to see how it works.</p>
        <p>Bring a rough sketch to the community or a project plan to the fellowship.</p>
        <p>You can work on your own or with a team.</p>
      </div>
    </div>
  </section>
}

function Pillars() {
  return <section className="deck" aria-label="How we work">
    <div className="stage">
      <ol className="pillars">
        {pillars.map(([title, text], index) =>
          <li key={title}>
            <img src={'/' + title.toLowerCase() + '.webp'} alt="" loading="lazy" />
            <div className="paper">
              <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" fillRule="evenodd"><path d={symbols[title]}/></svg>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              <span aria-hidden="true">0{index + 1} / 0{pillars.length}</span>
            </div>
          </li>
        )}
      </ol>
    </div>
  </section>
}

function Checklist() {
  const [selected, setSelected] = useState(() => criteria.map(() => false))
  const count = selected.filter(Boolean).length
  return <section className="wrap checklist" id="apply" aria-labelledby="eligibility" data-ready={count === criteria.length}>
    <div className="progress">
      <h2 id="eligibility">Eligibility checklist</h2>
      <div className="meter" aria-hidden="true">
        {criteria.map((line, i) => <svg key={line} className={i < count ? 'filled' : ''} viewBox="0 0 48 12" preserveAspectRatio="none">
          <path d={i % 2 ? 'M0 9H16L22 3H48' : 'M0 3H26L32 9H48'} />
          <rect x="4" y={i % 2 ? 6 : 0} width="6" height="6" />
        </svg>)}
      </div>
      <span role="status"><span key={count}>{count} / {criteria.length} checked</span></span>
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
  </section>
}

function Fellowship() {
  return <section id="fellowship" aria-labelledby="programme">
    <div className="wrap programme-layout">
      <div className="programme-heading">
        <h2 id="programme">The Outlier<br/>Fellowship</h2>
        <img className="prototype-sticker" src="/prototype.svg" alt="Prototype in progress" width="420" height="180"/>
      </div>
      <ol className="steps">
        <li>
          <h3>Funding and support</h3>
          <p>We offer funding and development opportunities to selected individuals and teams. You’ll need a clearly defined technical project and a plan to build it.</p>
        </li>
        <li>
          <h3>Show us how it works</h3>
          <p>Share a prototype, CAD model, simulation, code repository or research. Tell us what makes your approach different and what the funding would help you test.</p>
        </li>
        <li>
          <h3>How to apply</h3>
          <p>Check all eight criteria to unlock the application button. We evaluate each project and review progress with selected fellows.</p>
          <a className="text-link" href="#apply">Check eligibility <Arrow direction="down"/></a>
        </li>
      </ol>
    </div>
  </section>
}

function Community() {
  return <section id="community" className="community">
    <div className="panorama">
        <img src={site.communityIllustration} alt="Three fellows test a model glider together at a workshop bench." loading="lazy" width="1536" height="1024"/>
      <svg className="network" viewBox="0 0 200 56" aria-hidden="true">
        <path d="M8 40L42 20L78 34L118 8L149 29L189 17M42 20L100 48L149 29"/>
        {[[8,40],[42,20],[78,34],[118,8],[149,29],[189,17],[100,48]].map(([x,y]) =>
          <rect key={x} x={x-1} y={y-1} width="2" height="2"/>)}
      </svg>
    </div>
    <div className="wrap section">
      <h2>Join the Community</h2>
      <h3>Stuck on a build?<br/>Bring it to the group.</h3>
      <p>Meet other builders and engineers on Discord. Share a demo, ask for feedback or find someone to build with.</p>
      <Destination href={site.communityForm} name="Community sign-up">Join the Community <Arrow/></Destination>
      <small>Look for Discord access in the form’s confirmation message.</small>
    </div>
  </section>
}

function Partnerships() {
  return <section id="partnerships" className="wrap section">
    <div className="partner-intro">
      <h2>Partnerships</h2>
      <h3>Back the people building <em>the next prototype.</em></h3>
      <div>
        <p>Help ambitious projects get the funding, expertise and resources they need.</p>
        <Destination href={site.partnershipEnquiry} name="Partnership enquiry">Let’s Collaborate <Arrow/></Destination>
      </div>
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
  const motion = useStory()
  return <div id="home">
    <a className="skip" href="#main">Skip to content</a>
    <Header />
    <main id="main">
      <Hero motion={motion} />
      <Manifesto />
      <Pillars />
      <Projects />
      <Fellowship />
      <Checklist />
      <Community />
      <Partnerships />
    </main>
    <Footer />
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
