import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform} from 'motion/react';
import {entry} from './dex-data.js';
import {resumes} from '../data.js';
import {reducedMotion, scrollToId} from './motion.jsx';
const base = import.meta.env.BASE_URL;
const ease = [.2, .75, .15, 1];

// One-click résumé plus a disclosure with the other versions.
export function ResumeMenu({align = 'left'}) {
 const [open, setOpen] = useState(false); const ref = useRef(null);
 useEffect(() => {
  if (!open) return;
  const away = e => {if (!ref.current?.contains(e.target)) setOpen(false);}; const esc = e => e.key === 'Escape' && setOpen(false);
  addEventListener('pointerdown', away); addEventListener('keydown', esc);
  return () => {removeEventListener('pointerdown', away); removeEventListener('keydown', esc);};
 }, [open]);
 return <div className={'resume-menu ' + align} ref={ref}>
  <a className="btn" href={`${base}resumes/${resumes.ai.file}`} target="_blank" rel="noreferrer">Résumé</a>
  <button className="btn resume-more" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)}>Other versions <motion.span animate={{rotate: open ? 180 : 0}} aria-hidden="true">▾</motion.span></button>
  <AnimatePresence>{open && <motion.ul className="resume-list" role="menu" initial={{opacity: 0, y: -6, scale: .98}} animate={{opacity: 1, y: 0, scale: 1}} exit={{opacity: 0, y: -6}} transition={{duration: .18}}>
   {Object.values(resumes).map(r => <li key={r.file} role="none"><a role="menuitem" href={`${base}resumes/${r.file}`} target="_blank" rel="noreferrer">{r.label} <span aria-hidden="true">↓</span></a></li>)}
  </motion.ul>}</AnimatePresence>
 </div>;
}

// Red shell half with a Poké Ball arc at its inner edge (the right half is mirrored in CSS).
function Cap({side}) {
 return <div className={'kcap ' + side} aria-hidden="true">
  <svg viewBox="0 0 320 600" preserveAspectRatio="xMaxYMid slice">
   <defs><linearGradient id={'kcap-' + side} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d7402b"/><stop offset=".55" stopColor="#b82315"/><stop offset="1" stopColor="#8f1a0f"/></linearGradient>
    <radialGradient id={'kglass-' + side} cx="1" cy=".5" r=".6"><stop offset="0" stopColor="#ffffff"/><stop offset=".55" stopColor="#cfeef4"/><stop offset="1" stopColor="#8fd0de"/></radialGradient></defs>
   <rect width="320" height="600" fill={`url(#kcap-${side})`}/>
   <path d="M0 130 A 150 150 0 0 1 120 0" className="kcap-line"/><path d="M0 470 A 150 150 0 0 0 120 600" className="kcap-line"/>
   <path d="M60 0 A 220 220 0 0 0 0 150" className="kcap-line thin"/><path d="M60 600 A 220 220 0 0 1 0 450" className="kcap-line thin"/>
   {/* futuristic layer: circuit traces with flowing light, indicator lights, edge seam */}
   <g className="kcap-circuit">
    <path d="M30 210 H110 L140 240 V360 L110 390 H30"/><path d="M60 250 H95 V350 H60"/><path d="M180 60 V110 L210 140 H270"/>
    <path d="M180 540 V490 L210 460 H270"/><path d="M20 300 H120"/>
   </g>
   <g className="kcap-flow">
    <path d="M30 210 H110 L140 240 V360 L110 390 H30"/><path d="M180 60 V110 L210 140 H270"/><path d="M180 540 V490 L210 460 H270"/>
   </g>
   <g className="kcap-leds"><circle cx="30" cy="210" r="5"/><circle cx="30" cy="390" r="5"/><circle cx="270" cy="140" r="5"/><circle cx="270" cy="460" r="5"/><circle cx="120" cy="300" r="4"/></g>
   <rect x="314" y="0" width="6" height="600" className="kcap-seam"/>
   <circle cx="320" cy="300" r="150" className="kcap-ring"/>
   <g className="kcap-glass"><circle cx="320" cy="300" r="108" fill={`url(#kglass-${side})`}/>
   <circle cx="320" cy="300" r="108" className="kcap-rim"/>
    <circle cx="320" cy="300" r="88" className="kcap-hud a"/><circle cx="320" cy="300" r="66" className="kcap-hud b"/></g>
   <circle cx="270" cy="40" r="6" className="kcap-pin"/><circle cx="270" cy="560" r="6" className="kcap-pin"/>
  </svg>
 </div>;
}

// Futuristic HUD: corner brackets, tick rulers with travelling markers, a sweeping scan
// band and small live readouts. Purely decorative.
function Hud() {
 const [t, setT] = useState(0);
 useEffect(() => {if (reducedMotion()) return; const id = setInterval(() => setT(v => v + 1), 900); return () => clearInterval(id);}, []);
 const sync = 92 + (t * 7) % 8;
 return <div className="hud" aria-hidden="true">
  <i className="hud-c tl"/><i className="hud-c tr"/><i className="hud-c bl"/><i className="hud-c br"/>
  <div className="hud-ruler top"><span className="hud-mark"/></div>
  <div className="hud-ruler bottom"><span className="hud-mark rev"/></div>
  <div className="hud-sweep"/>
  <div className="hud-lines"><i/><i/><i/></div>
  <div className="hud-read r1 mono">SCAN <b>{sync}%</b></div>
  <div className="hud-read r2 mono">ID 0001 · SYNC <b className="blink">●</b></div>
  <div className="hud-read r3 mono">LAT 34.05 · LON −118.24</div>
 </div>;
}
// Rotating HUD rings around the subject (SVG so the dashes stay crisp).
function HudRings() {
 return <svg className="hud-rings" viewBox="0 0 400 400" aria-hidden="true">
  <circle cx="200" cy="200" r="186" className="hr a"/>
  <circle cx="200" cy="200" r="166" className="hr b"/>
  <circle cx="200" cy="200" r="146" className="hr c"/>
  <g className="hr-ticks">{Array.from({length: 60}, (_, i) => <line key={i} x1="200" y1="6" x2="200" y2={i % 5 ? 12 : 20} transform={`rotate(${i * 6} 200 200)`}/>)}</g>
 </svg>;
}
// The lift: a platform with a dashed orbit, a solid rim, and pulse rings that ripple outward.
function Lift() {
 return <svg className="lift" viewBox="0 0 400 130" aria-hidden="true">
  <ellipse cx="200" cy="65" rx="190" ry="52" className="lift-shadow"/>
  {[0, 1, 2].map(i => <ellipse key={i} cx="200" cy="65" rx="120" ry="33" className="lift-pulse" style={{animationDelay: `${i * .9}s`}}/>)}
  <ellipse cx="200" cy="65" rx="170" ry="46" className="lift-rim"/>
  <ellipse cx="200" cy="65" rx="146" ry="39" className="lift-orbit"/>
  <ellipse cx="200" cy="65" rx="112" ry="30" className="lift-orbit rev"/>
  <ellipse cx="200" cy="65" rx="78" ry="21" className="lift-core"/>
 </svg>;
}

// Hero: a full-screen, horizontal Kalos-style Pokédex. It is scroll-driven: the hero pins,
// scrolling down slides the red shell apart to reveal the Legends Z-A style entry screen,
// and scrolling back up closes it again.
export default function Pokedex() {
 const reduce = useRef(reducedMotion()).current;
 const sec = useRef(null), stage = useRef(null);
 const [wide, setWide] = useState(() => typeof matchMedia === 'undefined' || matchMedia('(min-width: 900px)').matches);
 useEffect(() => {const mq = matchMedia('(min-width: 900px)'); const on = () => setWide(mq.matches); mq.addEventListener('change', on); return () => mq.removeEventListener('change', on);}, []);
 const {scrollYProgress} = useScroll({target: sec, offset: ['start start', 'end end']});
 const prog = useSpring(scrollYProgress, {stiffness: 120, damping: 26, restDelta: .001});
 // 0 = closed, 1 = open. Desktop opens over the first half of the pinned scroll; phones over the first third of the hero.
 const open = useTransform(prog, wide ? [.04, .5] : [0, .3], reduce ? [1, 1] : [0, 1]);
 const [isOpen, setIsOpen] = useState(reduce);
 useMotionValueEvent(open, 'change', v => setIsOpen(v > .6));
 const infoOp = useTransform(open, [.5, .9], [0, 1]), infoX = useTransform(open, [.5, .9], [-18, 0]);
 const subjOp = useTransform(open, [.4, .85], [0, 1]), subjScale = useTransform(open, [.4, 1], [.9, 1]);
 const ctrlOp = useTransform(open, [.85, 1], [0, 1]);
 const hintOp = useTransform(open, [0, .15], [1, 0]);
 const px = useMotionValue(0), py = useMotionValue(0);
 const sx = useSpring(px, {stiffness: 80, damping: 18}), sy = useSpring(py, {stiffness: 80, damping: 18});
 const subjectX = useTransform(sx, v => v * 14), subjectY = useTransform(sy, v => v * 8);
 const gearNearX = useTransform(sx, v => v * -40), gearFarX = useTransform(sx, v => v * -16);
 const gearY = useTransform(sy, v => v * -14);
 const move = e => {if (reduce || e.pointerType !== 'mouse') return; const r = stage.current.getBoundingClientRect(); px.set((e.clientX - r.left) / r.width - .5); py.set((e.clientY - r.top) / r.height - .5);};
 const openByClick = () => {const el = sec.current; if (!el) return; const top = el.getBoundingClientRect().top + scrollY; window.scrollTo({top: top + (el.offsetHeight - innerHeight) * .55, behavior: 'smooth'});};
 const info = {style: {opacity: infoOp, x: infoX}};
 return <section id="entry" className={'zhero ' + (wide && !reduce ? 'pinned' : 'flow')} ref={sec}>
  <div className="zhero-pin">
   <motion.div className={'kdex ' + (isOpen ? 'open' : 'closed')} ref={stage} style={{'--open': open}} onPointerMove={move} onPointerLeave={() => {px.set(0); py.set(0);}}>
    <div className="zscreen">
     <div className="z-streak" aria-hidden="true"/><div className="z-streak two" aria-hidden="true"/>
     <Hud/>
     <motion.div className="z-logo" {...info}><span className="z-ring" aria-hidden="true"><i/></span><span>Pokédex</span></motion.div>
     <span className="z-glyphs mono" aria-hidden="true">Rotom·Dex 0001</span>

     <motion.div className="z-info" {...info}>
      <div className="z-tag"><span className="z-no mono">No. {entry.number}</span><h1>{entry.name}</h1></div>
      <p className="z-cat">{entry.category}</p>
      <div className="z-types">{entry.types.map(t => <span key={t} className="z-type"><i aria-hidden="true"/>Type · {t}</span>)}</div>
      <dl className="z-stats">{entry.stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="z-entry">
       <p className="z-lead">{entry.lead}</p>
       <ul className="z-notes">{entry.notes.map(([k, v]) => <li key={k}><span className="mono">{k}</span>{v}</li>)}</ul>
      </div>
     </motion.div>

     <div className="z-holo">
      <motion.span className="z-gear far" style={{x: gearFarX, y: gearY}} aria-hidden="true"/>
      <motion.span className="z-gear near" style={{x: gearNearX, y: gearY}} aria-hidden="true"/>
      <motion.div className="z-beam" style={{opacity: subjOp}} aria-hidden="true">{Array.from({length: 14}, (_, i) => <i key={i} style={{left: `${8 + (i * 37) % 84}%`, animationDelay: `${-i * .45}s`, animationDuration: `${2.6 + (i % 5) * .5}s`}}/>)}</motion.div>
      <HudRings/>
      <Lift/>
      <div className="z-subject-wrap"><motion.img className="z-subject" src={`${base}images/aryan-cutout.png`} alt="Aryan Parab standing at the Palace of Fine Arts" width="253" height="775" fetchPriority="high"
       style={{x: subjectX, y: subjectY, opacity: subjOp, scale: subjScale}}/></div>
     </div>

     <motion.nav className="z-controls" aria-label="Entry actions" style={{opacity: ctrlOp}}>
      <a href="#experience" onClick={e => {e.preventDefault(); scrollToId('experience');}}><b>A</b>Experience</a>
      <a href="#projects" onClick={e => {e.preventDefault(); scrollToId('projects');}}><b>X</b>Projects</a>
      <a href={`${base}resumes/${resumes.ai.file}`} target="_blank" rel="noreferrer"><b>+</b>Résumé</a>
      <a href="#contact" onClick={e => {e.preventDefault(); scrollToId('contact');}}><b>B</b>Contact</a>
     </motion.nav>
    </div>

    <button className="kcaps" onClick={openByClick} aria-label="Open the Pokédex" tabIndex={isOpen ? -1 : 0} style={{pointerEvents: isOpen ? 'none' : 'auto'}}>
     <Cap side="left"/><Cap side="right"/>
    </button>
    <motion.span className="k-hint mono" style={{opacity: hintOp}} aria-hidden="true">Scroll to open <b>↓</b></motion.span>
   </motion.div>
  </div>
 </section>;
}
