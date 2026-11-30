import React, {useEffect, useRef, useState} from 'react';
import Lenis from 'lenis';
import {motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, useInView, useReducedMotion, wrap} from 'motion/react';

export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ease = [0.2, 0.75, 0.15, 1];
export const spring = {type: 'spring', stiffness: 380, damping: 30};

// Smooth scroll for pointer devices; native scrolling stays for touch and reduced motion.
let lenis = null;
export function useSmoothScroll() {
 useEffect(() => {
  if (reducedMotion() || matchMedia('(pointer: coarse)').matches) return;
  lenis = new Lenis({lerp: 0.1, wheelMultiplier: 0.95, autoRaf: true});
  document.documentElement.classList.add('lenis-on');
  return () => {lenis?.destroy(); lenis = null; document.documentElement.classList.remove('lenis-on');};
 }, []);
}
// Freeze page scrolling while a full-screen sheet is open.
export function lockScroll(on) {
 if (lenis) on ? lenis.stop() : lenis.start();
 document.documentElement.style.overflow = on ? 'hidden' : '';
}
export function scrollToId(id) {
 const el = document.getElementById(id);
 if (!el) return;
 if (lenis) lenis.scrollTo(el, {duration: 1.5});
 else el.scrollIntoView({behavior: reducedMotion() ? 'instant' : 'smooth'});
}

// Elements marked data-reveal fade up once; content stays visible without JS or motion.
export function useReveal(ready) {
 useEffect(() => {
  if (!ready || !('IntersectionObserver' in window) || reducedMotion()) return;
  const targets = [...document.querySelectorAll('[data-reveal]:not(.is-visible)')];
  const io = new IntersectionObserver(entries => entries.forEach(e => {
   if (e.isIntersecting) {e.target.classList.add('is-visible'); io.unobserve(e.target);}
  }), {threshold: 0.12, rootMargin: '0px 0px -6% 0px'});
  targets.forEach(el => {el.classList.add('reveal-ready'); io.observe(el);});
  return () => io.disconnect();
 }, [ready]);
}

// Words rise from behind a mask when the heading enters view.
export function Split({text, className = '', delay = 0, step = 0.07, play}) {
 const ref = useRef(null);
 const seen = useInView(ref, {once: true, margin: '0px 0px -10% 0px'});
 const show = play ?? seen;
 const words = text.split(' ');
 return <span ref={ref} className={'split ' + className} aria-label={text}>
  {words.map((w, i) => <React.Fragment key={i}><span className="split-mask" aria-hidden="true">
   <motion.span className="split-word" initial={{y: '110%', rotate: 4}} animate={show ? {y: '0%', rotate: 0} : undefined}
    transition={{duration: 1.1, ease, delay: delay + i * step}}>{w}</motion.span>
  </span>{i < words.length - 1 ? ' ' : ''}</React.Fragment>)}
 </span>;
}

// Dex-style decode: characters cycle through glyphs before settling.
const glyphs = '0123456789ABCDEFGHJKLMNPRSTUVWXYZ◆◇#/';
export function Scramble({text, className = '', duration = 900, trigger}) {
 const ref = useRef(null);
 const seen = useInView(ref, {once: true});
 const [out, setOut] = useState(text);
 useEffect(() => {
  if (!seen || reducedMotion()) {setOut(text); return;}
  let raf; const start = performance.now();
  const tick = now => {
   const t = Math.min(1, (now - start) / duration);
   setOut(text.split('').map((c, i) => c === ' ' || i / text.length < t ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join(''));
   if (t < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
 }, [seen, text, trigger]);
 return <span ref={ref} className={className} aria-label={text}><span aria-hidden="true">{out}</span></span>;
}

// Counts up to a numeric value when scrolled into view (keeps suffixes such as ×, %, +).
export function Counter({value}) {
 const ref = useRef(null);
 const seen = useInView(ref, {once: true, amount: 0.6});
 const match = String(value).match(/^([\d,.]+)(.*)$/);
 const [shown, setShown] = useState(match && !reducedMotion() ? '0' + match[2] : value);
 useEffect(() => {
  if (!seen || !match || reducedMotion()) return;
  const target = parseFloat(match[1].replace(/,/g, '')), decimals = (match[1].split('.')[1] || '').length, comma = match[1].includes(',');
  let raf; const start = performance.now();
  const tick = now => {
   const t = Math.min(1, (now - start) / 1500), eased = 1 - Math.pow(1 - t, 4);
   let n = (target * eased).toFixed(decimals);
   if (comma) n = Number(n).toLocaleString('en-US');
   setShown(n + match[2]);
   if (t < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
 }, [seen]);
 return <span ref={ref} aria-label={value}>{shown}</span>;
}

// A spring-driven reticle for fine pointers. It locks onto interactive elements and
// shows a short label for anything with data-cursor.
export function Reticle() {
 const x = useMotionValue(-100), y = useMotionValue(-100);
 const sx = useSpring(x, {stiffness: 600, damping: 40, mass: 0.4}), sy = useSpring(y, {stiffness: 600, damping: 40, mass: 0.4});
 const [state, setState] = useState({on: false, lock: false, label: ''});
 useEffect(() => {
  if (reducedMotion() || !matchMedia('(pointer: fine)').matches) return;
  document.documentElement.classList.add('has-reticle');
  const move = e => {x.set(e.clientX); y.set(e.clientY);};
  const over = e => {
   const t = e.target.closest('a,button,summary,input,[role=tab],[data-cursor]');
   setState({on: true, lock: !!t, label: t?.closest('[data-cursor]')?.dataset.cursor || ''});
  };
  const leave = () => setState(s => ({...s, on: false}));
  addEventListener('pointermove', move); addEventListener('pointerover', over); document.addEventListener('pointerleave', leave);
  return () => {removeEventListener('pointermove', move); removeEventListener('pointerover', over); document.removeEventListener('pointerleave', leave); document.documentElement.classList.remove('has-reticle');};
 }, []);
 const gap = state.label ? 26 : state.lock ? 12 : 0;
 const corner = (dx, dy, k) => <motion.i key={k} className={'rc rc' + k} animate={{x: dx * gap, y: dy * gap}} transition={spring}/>;
 return <motion.div className={'reticle ' + (state.on ? 'on ' : '') + (state.lock ? 'lock' : '')} style={{x: sx, y: sy}} aria-hidden="true">
  {corner(-1, -1, 1)}{corner(1, -1, 2)}{corner(-1, 1, 3)}{corner(1, 1, 4)}
  <motion.b animate={{scale: state.lock ? 0 : 1}}/>
  <motion.span className="rc-label mono" initial={false} animate={{opacity: state.label ? 1 : 0, scale: state.label ? 1 : .6}}>{state.label}</motion.span>
 </motion.div>;
}

// Pulls a CTA toward the pointer with a spring.
export function Magnetic({children, strength = 0.3}) {
 const ref = useRef(null);
 const x = useSpring(0, {stiffness: 220, damping: 16}), y = useSpring(0, {stiffness: 220, damping: 16});
 const fine = typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches && !reducedMotion();
 return <motion.span className="magnetic" ref={ref} style={{x, y}}
  onPointerMove={e => {if (!fine) return; const r = ref.current.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * strength); y.set((e.clientY - r.top - r.height / 2) * strength);}}
  onPointerLeave={() => {x.set(0); y.set(0);}}>{children}</motion.span>;
}

// Marquee speed and direction follow scroll velocity.
export function Marquee({items, base = 2.2, outline = true}) {
 const reduce = useReducedMotion();
 const baseX = useMotionValue(0);
 const {scrollY} = useScroll();
 const velocity = useSpring(useVelocity(scrollY), {damping: 50, stiffness: 400});
 const factor = useTransform(velocity, [-2000, 0, 2000], [-4, 0, 4], {clamp: false});
 const x = useTransform(baseX, v => `${wrap(-50, 0, v)}%`);
 const dir = useRef(-1);
 useAnimationFrame((t, delta) => {
  if (reduce) return;
  const f = factor.get();
  if (f < 0) dir.current = 1; else if (f > 0) dir.current = -1;
  baseX.set(baseX.get() + dir.current * base * (delta / 1000) * (1 + Math.abs(f)));
 });
 const row = items.map((t, i) => <span key={i} className={outline && i % 2 ? 'outline' : ''}>{t}<i aria-hidden="true">◆</i></span>);
 return <div className="marquee" aria-hidden="true"><motion.div className="marquee-track" style={{x}}>{row}{row}</motion.div></div>;
}

// Subtle 3D tilt that follows the pointer.
export function Tilt({children, className = '', max = 8, ...rest}) {
 const rx = useSpring(0, {stiffness: 160, damping: 18}), ry = useSpring(0, {stiffness: 160, damping: 18});
 const reduce = useReducedMotion();
 return <motion.div className={className} style={{rotateX: rx, rotateY: ry, transformPerspective: 1000}} {...rest}
  onPointerMove={e => {if (reduce || e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); ry.set(((e.clientX - r.left) / r.width - .5) * max * 2); rx.set(-((e.clientY - r.top) / r.height - .5) * max * 2);}}
  onPointerLeave={() => {rx.set(0); ry.set(0);}}>{children}</motion.div>;
}
