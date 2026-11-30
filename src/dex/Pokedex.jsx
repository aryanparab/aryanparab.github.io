import React, {useEffect, useRef, useState} from 'react';
import {animate, motion, useAnimationControls, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform} from 'motion/react';
import {entry} from './dex-data.js';
import {resumes} from '../data.js';
import {reducedMotion, scrollToId} from './motion.jsx';
import {AnimatePresence} from 'motion/react';
const base = import.meta.env.BASE_URL;
const hinge = {type: 'spring', stiffness: 55, damping: 11, mass: 1.1};
const settle = {type: 'spring', stiffness: 85, damping: 15, restDelta: .5};

// The hero is a physical Pokédex in 3D space. It drops in closed, the lid swings open on a
// spring hinge, the screen boots, and the entry types in. It follows the pointer, floats,
// and tilts back into the floor as you scroll away.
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

export default function Pokedex() {
 const section = useRef(null);
 const reduce = useRef(reducedMotion()).current;
 const [wide, setWide] = useState(() => typeof matchMedia === 'undefined' || matchMedia('(min-width: 900px)').matches);
 const [stage, setStage] = useState(reduce ? 'open' : 'closed'); // closed → opening → open
 const dex = useAnimationControls();

 // Lid hinge: -180 = folded over the body, 0 = open. Faces swap at 90°.
 const lid = useMotionValue(reduce ? 0 : -180);
 const innerOpacity = useTransform(lid, [-180, -92, -88, 0], [0, 0, 1, 1]);
 const coverOpacity = useTransform(lid, [-180, -92, -88, 0], [1, 1, 0, 0]);

 // Pointer tilt + scroll-away depth.
 const px = useMotionValue(0), py = useMotionValue(0);
 const tiltX = useSpring(useTransform(py, [-.5, .5], [9, -9]), {stiffness: 110, damping: 18});
 const tiltY = useSpring(useTransform(px, [-.5, .5], [-13, 13]), {stiffness: 110, damping: 18});
 const {scrollYProgress} = useScroll({target: section, offset: ['start start', 'end start']});
 const scroll = useSpring(scrollYProgress, {stiffness: 120, damping: 26});
 const backTilt = useTransform(scroll, [0, 1], [0, reduce ? 0 : 38]);
 const rotateX = useTransform([tiltX, backTilt], ([a, b]) => a + b);
 const sink = useTransform(scroll, [0, 1], [0, reduce ? 0 : 180]);
 const shrink = useTransform(scroll, [0, 1], [1, reduce ? 1 : .82]);
 const glareX = useTransform(px, [-.5, .5], [20, 80]), glareY = useTransform(py, [-.5, .5], [10, 70]);
 const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,.22), transparent 45%)`;
 const shadowScale = useTransform([tiltX, backTilt], ([a, b]) => 1 - (a + b) / 120);
 const fold = useTransform(lid, v => v / 2);
 const floorY = useTransform(scroll, [0, 1], [0, -120]);

 useEffect(() => {
  const mq = matchMedia('(min-width: 900px)'); const on = () => setWide(mq.matches);
  mq.addEventListener('change', on); return () => mq.removeEventListener('change', on);
 }, []);

 const open = () => {
  if (stage !== 'closed') return;
  setStage('opening');
  dex.start({x: '0%', scale: 1, transition: {type: 'spring', stiffness: 60, damping: 15}});
  animate(lid, 0, {...hinge, onComplete: () => setStage('open')});
 };
 useEffect(() => {
  if (reduce) return;
  let t;
  dex.start({y: 0, rotateX: 0, scale: wide ? .9 : 1, transition: settle});
  t = setTimeout(open, 1250);
  return () => clearTimeout(t);
 }, []);
 // after opening (or if never wide), make sure state is consistent
 const isOpen = stage !== 'closed';
 // Signature moment: the lens flashes and one scan line crosses the screen before the device hands off to Projects.
 const [scan, setScan] = useState(0);
 const scanTo = id => {if (reduce) {scrollToId(id); return;} setScan(n => n + 1); setTimeout(() => scrollToId(id), 320);};

 const onMove = e => {
  if (e.pointerType !== 'mouse' || reduce) return;
  const r = section.current.getBoundingClientRect();
  px.set((e.clientX - r.left) / r.width - .5); py.set((e.clientY - r.top) / r.height - .5);
 };
 const reveal = d => ({initial: reduce ? false : {opacity: 0, y: 14, filter: 'blur(4px)'}, animate: isOpen ? {opacity: 1, y: 0, filter: 'blur(0px)'} : undefined, transition: {duration: .6, ease: [.2, .75, .15, 1], delay: (reduce ? 0 : .55) + d}});
 const lidStyle = wide ? {rotateY: lid, z: 6, transformOrigin: '0% 50%'} : {rotateX: fold, transformOrigin: '50% 0%'};

 return <section id="entry" className="hero" ref={section} onPointerMove={onMove} onPointerLeave={() => {px.set(0); py.set(0);}}>
  <div className="floor" aria-hidden="true"><motion.div className="floor-grid" style={{y: floorY}}/></div>
  <motion.div className="dex-shadow" aria-hidden="true" style={{scaleX: shadowScale, y: sink}}/>

  <motion.div className="stage" style={{rotateX, rotateY: tiltY, y: sink, scale: shrink}}>
   <motion.div className="float" animate={reduce ? undefined : {y: [0, -10, 0]}} transition={{duration: 5, repeat: Infinity, ease: 'easeInOut'}}>
    <motion.div className={'dex ' + (isOpen ? 'is-open' : 'is-closed')} animate={dex}
     initial={reduce ? false : {y: 260, rotateX: 60, scale: .7, x: wide ? '25%' : '0%'}}>
     <div className="dex-body">
      <div className="dex-plate" aria-hidden="true"/>
      <div className="dex-top" aria-hidden="true">
       <span className="lens"><motion.i key={scan} animate={isOpen ? {scale: [1, 1.18, 1], boxShadow: ['0 0 0 0 rgba(255,255,255,0)', '0 0 0 10px rgba(255,255,255,.35)', '0 0 0 0 rgba(255,255,255,0)']} : undefined} transition={{duration: scan ? .35 : .6, delay: scan ? 0 : .2}}/></span>
       {[0, 1, 2].map(i => <motion.span key={i} className="led" animate={stage === 'opening' ? {opacity: [1, .2, 1, .2, 1]} : undefined} transition={{duration: .8, delay: i * .12}}/>)}
      </div>
      <figure className="dex-screen">
       <motion.img src={`${base}images/aryan-columns.jpg`} alt="Aryan Parab leaning against a column at the Palace of Fine Arts, San Francisco" width="1100" height="1467" fetchPriority="high"
        initial={reduce ? false : {clipPath: 'inset(50% 0 50% 0)', filter: 'brightness(2.2)'}}
        animate={isOpen ? {clipPath: 'inset(0% 0 0% 0)', filter: 'brightness(1)'} : undefined}
        transition={{duration: .7, ease: [.7, 0, .2, 1], delay: reduce ? 0 : .35}}/>
       {scan > 0 && <motion.span key={scan} className="scan" aria-hidden="true" initial={{top: '4%', opacity: 1}} animate={{top: '92%', opacity: [1, 1, 0]}} transition={{duration: .34, ease: 'easeInOut'}}/>}
       <figcaption><span className="mono caps">No. {entry.number}</span><span>Palace of Fine Arts, San Francisco</span></figcaption>
      </figure>
      <div className="dex-bottom" aria-hidden="true"><span className="dpad"/><span className="slot"/><span className="speaker"><i/><i/><i/><i/></span></div>
      <motion.span className="glare" style={{background: glare}} aria-hidden="true"/>
     </div>

     <motion.div className="dex-lid" style={lidStyle}>
      <motion.div className="lid-in" style={{opacity: wide ? innerOpacity : 1}}>
       <motion.p className="entry-no" {...reveal(0)}><span className="mono caps">No. {entry.number}</span>{entry.category}</motion.p>
       <motion.h1 {...reveal(.06)}>{entry.name}</motion.h1>
       <motion.p className="entry-pitch" {...reveal(.12)}>{entry.pitch}</motion.p>
       <motion.div className="types" {...reveal(.16)}>{entry.types.map(([l, t]) => <span key={t} className={'type type-' + t}>{l}</span>)}</motion.div>
       <motion.div className="actions" {...reveal(.2)}>
        <motion.a whileHover={{y: -2}} whileTap={{scale: .96}} className="btn primary" href="#projects" onClick={e => {e.preventDefault(); scanTo('projects');}}>View projects <span aria-hidden="true">↓</span></motion.a>
        <ResumeMenu/>
       </motion.div>
       <motion.p className="entry-links" {...reveal(.24)}>
        <a href="mailto:amparab@usc.edu">Email</a><a href="https://github.com/aryanparab" target="_blank" rel="noreferrer">GitHub ↗</a><a href="https://www.linkedin.com/in/aryan-parab-0b44991b2" target="_blank" rel="noreferrer">LinkedIn ↗</a>
       </motion.p>
       <motion.dl className="facts" {...reveal(.28)}>{entry.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</motion.dl>
      </motion.div>
      {wide && <motion.button className="lid-out" style={{opacity: coverOpacity, pointerEvents: isOpen ? 'none' : 'auto'}} onClick={open} aria-label="Open the Pokédex" tabIndex={isOpen ? -1 : 0}>
       <span className="lid-line"/><motion.span className="lid-button" animate={isOpen ? undefined : {scale: [1, 1.08, 1]}} transition={{duration: 1.2, repeat: Infinity}}/>
       <span className="lid-label"><span className="mono caps">No. 0001</span><b>Tap to open</b></span>
      </motion.button>}
     </motion.div>
    </motion.div>
   </motion.div>
  </motion.div>

 </section>;
}
