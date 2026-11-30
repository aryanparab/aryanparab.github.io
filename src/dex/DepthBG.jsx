import React, {useEffect} from 'react';
import {motion, useMotionValue, useScroll, useSpring, useTransform, useReducedMotion} from 'motion/react';

// Fixed background shared by the whole page (the open Pokédex screen is transparent, so it
// shows through). Five depth planes: each moves at its own rate with scroll AND with the
// pointer, far planes barely and near planes a lot, which is what makes it read as deep.
function rng(seed) {let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647;}
const r = rng(4242);
const rings = [[6, 10, 260], [76, 4, 180], [86, 48, 320], [10, 60, 200], [50, 84, 280], [40, 30, 140]];
const panels = [
 {x: 4, y: 20, w: 200, h: 130, d: 0, rot: -12}, {x: 82, y: 14, w: 150, h: 210, d: 1, rot: 16}, {x: 68, y: 60, w: 240, h: 150, d: 2, rot: -7},
 {x: 12, y: 66, w: 160, h: 200, d: 1, rot: 11}, {x: 46, y: 90, w: 210, h: 120, d: 0, rot: 5}, {x: 28, y: 38, w: 100, h: 100, d: 2, rot: -20},
];
const marks = Array.from({length: 26}, () => ({x: r() * 100, y: r() * 140, s: .6 + r() * .9, d: r()}));
const motes = Array.from({length: 40}, () => ({x: r() * 100, size: 2 + r() * 4, dur: 18 + r() * 24, delay: -r() * 30, depth: r()}));

export default function DepthBG() {
 const reduce = useReducedMotion();
 const {scrollY} = useScroll();
 const s = useSpring(scrollY, {stiffness: 70, damping: 22});
 const k = reduce ? 0 : 1;
 const mx = useMotionValue(0), my = useMotionValue(0);
 const px = useSpring(mx, {stiffness: 50, damping: 18}), py = useSpring(my, {stiffness: 50, damping: 18});
 useEffect(() => {
  if (reduce) return;
  const move = e => {mx.set(e.clientX / innerWidth - .5); my.set(e.clientY / innerHeight - .5);};
  addEventListener('pointermove', move); return () => removeEventListener('pointermove', move);
 }, [reduce]);
 // depth factor: 0 = far, 1 = near
 const plane = d => ({
  x: useTransform(px, v => v * (6 + d * 70) * -k),
  y: useTransform([s, py], ([sv, pv]) => (-sv * (.03 + d * .34) + pv * (6 + d * 50) * -1) * k),
 });
 const p0 = plane(0), p1 = plane(.25), p2 = plane(.5), p3 = plane(.75), p4 = plane(1);
 const grid = useTransform(s, v => `${(v * .45 * k) % 72}px`);
 const tiltX = useTransform(py, v => 62 + v * -6 * k), tiltY = useTransform(px, v => v * 8 * k);
 return <div className="depth-bg" aria-hidden="true">
  <motion.div className="dp dp-rings" style={p0}>
   {rings.map(([x, y, sz], i) => <svg key={i} viewBox="0 0 100 100" style={{left: x + '%', top: y + '%', width: sz, height: sz}}>
    <circle cx="50" cy="50" r="46"/><path d="M4 50h30M66 50h30"/><circle cx="50" cy="50" r="14"/>
    <circle cx="50" cy="50" r="38" className="tick"/>
   </svg>)}
  </motion.div>
  <div className="dp-ceiling"><motion.div className="dp-grid top" style={{backgroundPositionY: grid, rotateX: useTransform(tiltX, v => -v), rotateY: tiltY}}/></div>
  <div className="dp-floor"><motion.div className="dp-grid" style={{backgroundPositionY: grid, rotateX: tiltX, rotateY: tiltY}}/></div>
  <motion.div className="dp dp-marks" style={p1}>{marks.filter(m => m.d < .5).map((m, i) => <span key={i} className="mark" style={{left: m.x + '%', top: m.y + '%', scale: m.s}}/>)}</motion.div>
  {[p2, p3, p4].map((st, d) => <motion.div key={d} className={'dp dp-panels depth-' + d} style={st}>
   {panels.filter(pn => pn.d === d).map((pn, i) => <span key={i} className="panel" style={{left: pn.x + '%', top: pn.y + '%', width: pn.w, height: pn.h, '--rot': pn.rot + 'deg', animationDelay: `${-i * 3 - d}s`}}><i/></span>)}
  </motion.div>)}
  <motion.div className="dp dp-marks near" style={p4}>{marks.filter(m => m.d >= .5).map((m, i) => <span key={i} className="mark" style={{left: m.x + '%', top: m.y + '%', scale: m.s * 1.4}}/>)}</motion.div>
  <motion.div className="dp dp-motes" style={p3}>
   {motes.map((m, i) => <span key={i} style={{left: m.x + '%', width: m.size, height: m.size, animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s`, opacity: .2 + m.depth * .5, filter: m.depth < .35 ? 'blur(1.5px)' : 'none'}}/>)}
  </motion.div>
  <div className="dp-vignette"/>
 </div>;
}
