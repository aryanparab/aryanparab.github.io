import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useInView} from 'motion/react';
import {experience, resumes, skills} from '../data.js';
import {nav} from './dex-data.js';
import {scrollToId, ease, Tilt} from './motion.jsx';
const base = import.meta.env.BASE_URL;

// Quiet, predictable reveal: a short rise and fade. Reduced motion shows content immediately (MotionConfig).
export const inView = (d = 0) => ({initial: {opacity: 0, y: 12}, whileInView: {opacity: 1, y: 0}, viewport: {once: true, margin: '0px 0px -8% 0px'},
 transition: {duration: .45, ease: [.2, .75, .15, 1], delay: d}});

export function Ball({size = 18}) {
 return <svg className="ball" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/><path d="M1.5 10h17"/><circle cx="10" cy="10" r="2.6"/></svg>;
}

export function SectionHead({no, title, note}) {
 return <motion.header className="sec-head" {...inView()}>
  <h2>{title}</h2>
  {note && <p>{note}</p>}
 </motion.header>;
}

// No bar: just a floating menu button at the top-left; the page uses the full screen.
export function Header() {
 const [active, setActive] = useState(''), [menu, setMenu] = useState(false);
 const wrap = useRef(null);
 useEffect(() => {
  const io = new IntersectionObserver(es => es.forEach(e => {if (e.isIntersecting) setActive(e.target.id);}), {rootMargin: '-45% 0px -50% 0px'});
  ['entry', ...nav.map(([id]) => id)].forEach(id => {const el = document.getElementById(id); el && io.observe(el);});
  return () => io.disconnect();
 }, []);
 useEffect(() => {
  if (!menu) return;
  const out = e => {if (!wrap.current?.contains(e.target)) setMenu(false);};
  const key = e => {if (e.key === 'Escape') setMenu(false);};
  addEventListener('pointerdown', out); addEventListener('keydown', key);
  return () => {removeEventListener('pointerdown', out); removeEventListener('keydown', key);};
 }, [menu]);
 const go = id => e => {e.preventDefault(); setMenu(false); scrollToId(id);};
 return <header className="floatbar">
  <div className="fb-menu" ref={wrap}>
   <button className={'fb-burger' + (menu ? ' on' : '')} aria-expanded={menu} aria-controls="fb-nav" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}><i/><i/><i/></button>
   <AnimatePresence>
    {menu && <motion.nav id="fb-nav" className="fb-nav" aria-label="Sections"
     initial={{opacity: 0, y: -8, scale: .96}} animate={{opacity: 1, y: 0, scale: 1}} exit={{opacity: 0, y: -6, scale: .97}} transition={{duration: .2, ease}}>
     {nav.map(([id, label], i) => <motion.a key={id} href={'#' + id} onClick={go(id)} aria-current={active === id ? 'true' : undefined}
      initial={{opacity: 0, x: -8}} animate={{opacity: 1, x: 0}} transition={{delay: .03 * i + .04, duration: .2}}>
      <span className="mono">{String(i + 1).padStart(2, '0')}</span>{label}</motion.a>)}
     <a className="fb-home" href="#entry" onClick={go('entry')}><Ball/>Aryan Parab · Home</a>
     <a className="fb-resume" href={`${base}resumes/${resumes.ai.file}`} target="_blank" rel="noreferrer">Résumé <span aria-hidden="true">↗</span></a>
    </motion.nav>}
   </AnimatePresence>
  </div>
 </header>;
}

// One substantive line per role, visible before it's opened. All from the role's own notes.
const previews = {
 'Cadence Design Systems': 'A QA agent that writes Playwright/Katalon tests (~200 scripts covering ~700 test cases), plus security and Jira automation agents.',
 'USC Marshall School of Business': 'Reproducible LLM evaluations that measure hallucination and factual consistency in models like Claude and Llama.',
 'Deloitte': 'Data rationalization with Python, SQL, and clustering, presented through Power BI dashboards.',
 'Springwood': 'Built a website with ChatGPT-powered client interactions and wired WebEngage analytics into it.',
 'AIESEC in Mumbai': 'Led a team of 16, set up 12+ international partnerships, and grew operations 25%.',
};
// Roles with two distinct initiatives get their own blocks (indexes into points / more).
const initiatives = {
 'Cadence Design Systems': [['QA test agent', [0, 1], [0, 1]], ['Cloudflare security agents', [2], [2, 3]], ['Jira broker & IT automation', [3], [4, 5, 6]], ['Enterprise agent platform', [4], [7]]],
};
const stopName = {'Cadence Design Systems': 'Cadence', 'USC Marshall School of Business': 'USC Marshall', 'AIESEC in Mumbai': 'AIESEC'};
const isNow = e => /present/i.test(e.date);

function Role({e, i, onSeen}) {
 const ref = useRef(null);
 const seen = useInView(ref, {margin: '-40% 0px -50% 0px'});
 useEffect(() => {if (seen) onSeen(i);}, [seen]);
 const groups = initiatives[e.name]?.map(([t, p, m]) => [t, [...p.map(k => e.points[k]), ...m.map(k => e.more[k])]]) || [[null, [...e.points, ...e.more]]];
 return <motion.li ref={ref} id={'role-' + i} className="role open" {...inView()}>
  <div className="role-row">
   <span className="role-date mono">{e.date.replace('—', '–')}{isNow(e) && <b className="now">Now</b>}</span>
   <span className="role-main">
    <strong className="role-co">{e.name}</strong>
    <span className="role-title">{e.role} · {e.location}</span>
    <span className="role-preview">{previews[e.name]}</span>
   </span>
  </div>
  <div className="role-body">
   <div className={'role-groups ' + (groups.length > 1 ? 'split' : '')}>
    {groups.map(([t, items]) => <div className="role-group" key={t || 'all'}>
     {t && <h4>{t}</h4>}
     <ul>{items.map(p => <li key={p}>{p}</li>)}</ul>
    </div>)}
   </div>
  </div>
 </motion.li>;
}

const badgeCase = [
 {name: 'USC Claude AI Hackathon', result: 'Winner', when: '2025', note: 'Four-hour build', shape: 'star'},
 {name: 'USC ACM Hackathon', result: 'Winner', when: '2026', note: 'USC', shape: 'star'},
 {name: 'Quantum hackathon', result: '1st runner-up', when: 'Undergrad', note: 'Podium finish', shape: 'shield'},
 {name: 'AWS Solutions Architect', result: 'Certified', when: 'At Deloitte', note: 'Amazon Web Services', shape: 'hex'},
 {name: 'Microsoft PL-300', result: 'Certified', when: 'At Deloitte', note: 'Power BI Data Analyst', shape: 'circle'},
];
const emblem = {
 star: 'M20 3l4.6 10 10.9 1.2-8.2 7.3 2.4 10.7L20 26.6l-9.7 5.6 2.4-10.7-8.2-7.3L15.4 13Z',
 shield: 'M20 3 34 8v11c0 9-6 15-14 18C12 34 6 28 6 19V8Z',
 hex: 'M20 3 35 11.5v17L20 37 5 28.5v-17Z',
 circle: 'M20 4a16 16 0 1 0 .01 0Z',
};
function BadgeCase() {
 return <div className="badge-case">
  <div className="badge-case-head"><h3>Badge case</h3><span>Wins, podiums and certifications</span></div>
  <ul>{badgeCase.map((b, i) => <motion.li key={b.name} tabIndex={0} {...inView(i * .05)} whileHover={{y: -4}} whileFocus={{y: -4}}>
   <svg viewBox="0 0 40 40" className={'emblem ' + b.shape} aria-hidden="true"><path d={emblem[b.shape]}/>{b.shape === 'shield' && <text x="20" y="25" textAnchor="middle">2</text>}</svg>
   <span className="badge-text"><strong>{b.name}</strong><span>{b.result} · {b.when}</span><em>{b.note}</em></span>
  </motion.li>)}</ul>
 </div>;
}

export function Experience() {
 const [active, setActive] = useState(0), [visited, setVisited] = useState(() => new Set([0]));
 const onSeen = i => {setActive(i); setVisited(v => (v.has(i) ? v : new Set([...v, i])));};
 return <section id="experience" className="sec">
  <SectionHead title="Experience" note="The route so far, newest stop first."/>
  <div className="xp">
   <nav className="route-rail" aria-label="Jump to a role">
    <ol>{experience.map((e, i) => <li key={e.name} className={(visited.has(i) ? 'visited ' : '') + (active === i ? 'active' : '')}>
     <a href={'#role-' + i} onClick={ev => {ev.preventDefault(); scrollToId('role-' + i);}}>
      <span className="stop" aria-hidden="true"/>
      <span><strong>{stopName[e.name] || e.name}</strong><em>{e.date.match(/\d{4}/)[0]}{isNow(e) ? ' · now' : ''}</em></span>
     </a>
    </li>)}</ol>
   </nav>
   <ol className="roles card">{experience.map((e, i) => <Role key={e.name} e={e} i={i} onSeen={onSeen}/>)}</ol>
  </div>
  <BadgeCase/>
 </section>;
}

// Skills: four groups, each a card of chips that pop in.
const skillBlurb = {
 'Languages': 'What I write every day.',
 'AI & agents': 'Models, retrieval and agent systems.',
 'Systems & robotics': 'When it has to be fast or physical.',
 'Web & infrastructure': 'Shipping it to real users.',
};
export function Skills() {
 return <section id="skills" className="sec">
  <SectionHead title="Skills" note="What I reach for, grouped by the kind of work."/>
  <div className="skills-grid">
   {skills.map(([title, items], g) => <motion.article className="skill-card" key={title} {...inView(g * .06)} whileHover={{y: -4}}>
    <div className="skill-head"><span className="mono caps">{String(g + 1).padStart(2, '0')}</span><h3>{title}</h3></div>
    <p>{skillBlurb[title]}</p>
    <motion.ul initial="h" whileInView="s" viewport={{once: true}} variants={{s: {transition: {staggerChildren: .03, delayChildren: .1}}}}>
     {items.split(', ').map(t => <motion.li key={t} variants={{h: {opacity: 0, scale: .85}, s: {opacity: 1, scale: 1}}}>{t}</motion.li>)}
    </motion.ul>
   </motion.article>)}
  </div>
 </section>;
}

export function Contact() {
 return <section id="contact" className="sec contact">
  <SectionHead no="05" title="Let’s build something."/>
  <motion.div className="contact-row" {...inView(.1)}>
   <a className="contact-mail" href="mailto:amparab@usc.edu">amparab@usc.edu <span aria-hidden="true">↗</span></a>
   <div className="contact-links">
    <a href="https://www.linkedin.com/in/aryan-parab-0b44991b2" target="_blank" rel="noreferrer">LinkedIn ↗</a>
    <a href="https://github.com/aryanparab" target="_blank" rel="noreferrer">GitHub ↗</a>
   </div>
  </motion.div>
  <motion.div className="resumes" {...inView(.15)}>
   <span className="mono">Résumés</span>
   {Object.values(resumes).map(r => <a key={r.file} href={`${base}resumes/${r.file}`} target="_blank" rel="noreferrer">{r.label} ↓</a>)}
  </motion.div>
  <footer className="foot mono"><span>© {new Date().getFullYear()} Aryan Parab</span><span>Pokédex No. 0001</span><a href="#entry" onClick={e => {e.preventDefault(); scrollToId('entry');}}>Back to top ↑</a></footer>
 </section>;
}
