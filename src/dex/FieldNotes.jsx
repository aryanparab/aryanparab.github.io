import React, {useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {AnimatePresence, LayoutGroup, motion} from 'motion/react';
import {projects} from '../data.js';
import {track} from '../analytics.js';
import {ease, scrollToId, lockScroll, reducedMotion} from './motion.jsx';
import {SectionHead, inView} from './Sections.jsx';
const base = import.meta.env.BASE_URL;

const typeKey = c => c.toLowerCase();
const no = p => String(projects.indexOf(p) + 1).padStart(3, '0');
const byId = id => projects.find(p => p.id === id);
const filters = ['All', 'AI', 'Systems', 'Robotics'];
const openProject = id => {dispatchEvent(new CustomEvent('dex:open', {detail: id})); setTimeout(() => scrollToId('catalog'), 40);};

// Pokémon types as an editorial layer over the real engineering category.
const ptype = {AI: ['Electric', 'M9 1 3 9h4l-1 6 6-8H8z'], Systems: ['Steel', 'M8 1l6 3.5v7L8 15l-6-3.5v-7z'], Robotics: ['Fighting', 'M3 4h10l-2 8H5zM6 4V2h4v2']};
export function TypeChip({cat, small}) {
 const [poke, d] = ptype[cat] || ['', ''];
 return <span className={'tchip type-' + typeKey(cat) + (small ? ' small' : '')}>
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d={d}/></svg>{cat}{!small && <em>{poke}</em>}
 </span>;
}

/* ---------- Evidence: one per featured project ---------- */
function LevelDBChart() {
 const bars = [['Baseline LevelDB', 1], ['ZoneMaps + SIMD', 31.2]];
 return <div className="ev-bars" aria-label="Selective queries: baseline 1×, with ZoneMaps and SIMD 31.2× faster">
  {bars.map(([lbl, v], i) => <div className="ev-bar" key={lbl}>
   <span>{lbl}</span>
   <div className="ev-track"><motion.i className={i ? 'hot' : ''} initial={{width: 0}} whileInView={{width: `${Math.max(3, v / 31.2 * 100)}%`}} viewport={{once: true}} transition={{duration: 1, ease, delay: .15 + i * .15}}/></div>
   <b className="mono">{v}×</b>
  </div>)}
  <p>10M-record IoT workload, selective queries · 92.3% of blocks skipped · ~0.3% storage overhead</p>
 </div>;
}
function SuperMemoryFlow() {
 const steps = ['Screen change', 'Vision LLM extracts', 'Timed summaries', 'Local retrieval'];
 return <ol className="ev-flow" aria-label="Screen change, vision LLM extraction, timed summaries, local retrieval">
  {steps.map((st, i) => <motion.li key={st} initial={{opacity: 0, y: 8}} whileInView={{opacity: 1, y: 0}} viewport={{once: true}} transition={{delay: .1 + i * .12}}><b className="mono">{i + 1}</b>{st}</motion.li>)}
  <motion.span className="ev-dot" aria-hidden="true" animate={{left: ['6%', '94%']}} transition={{duration: 3, repeat: Infinity, ease: 'easeInOut', repeatDelay: .5}}/>
 </ol>;
}
function SinbadShot({caption = true}) {
 return <figure className="ev-shot">
  <img src={`${base}images/proj-sinbad.jpg`} alt="Sinbad AI start screen: 'Every choice leaves a different world' with a story setup form" width="1440" height="900" loading="lazy"/>
  {caption && <figcaption>Your choices. A campaign that remembers.</figcaption>}
 </figure>;
}
const evidence = {sinbad: SinbadShot, leveldb: LevelDBChart, supermemory: SuperMemoryFlow};

// Case studies follow "what it does → what I built → what I measured or learned", built from each project's own notes.
const sb = byId('sinbad'), lv = byId('leveldb'), sm = byId('supermemory');
const caseStudies = {
 ...(sb && {sinbad: [['What I built', [sb.notes[1], sb.notes[4]]], ['What I tested and learned', [sb.notes[5], sb.notes[2], sb.notes[3]]]]}),
 ...(lv && {leveldb: [['What I built', [lv.notes[0], lv.notes[1]]], ['What I measured', [lv.notes[2], lv.notes[3], lv.notes[4]]]]}),
 ...(sm && {supermemory: [['What I built', sm.notes]]}),
};

/* ---------- Selected work ---------- */
function Featured() {
 const big = byId('sinbad'), side = ['leveldb', 'supermemory'].map(byId).filter(Boolean);
 return <div className="selected">
  <div className="selected-head"><h3>Selected work</h3><a href="#catalog" onClick={e => {e.preventDefault(); scrollToId('catalog');}}>See all {projects.length} projects ↓</a></div>
  <div className="selected-grid">
   {big && <motion.article className="feat big" {...inView()}>
    <div className="feat-media"><SinbadShot/></div>
    <div className="feat-body">
     <div className="feat-meta"><TypeChip cat={big.category}/><span className="mono">Shipped · {big.date}</span></div>
     <h3>{big.name}</h3>
     <p>An AI tabletop adventure: the model proposes the story, and a FastAPI backend validates every change to game state before it counts.</p>
     <div className="feat-links">
      {big.liveUrl && <a className="btn primary small" href={big.liveUrl} target="_blank" rel="noreferrer">Live demo ↗</a>}
      <button className="btn small" onClick={() => openProject(big.id)}>Case study</button>
      {big.codeUrl && <a className="btn small" href={big.codeUrl} target="_blank" rel="noreferrer">Code ↗</a>}
     </div>
    </div>
   </motion.article>}
   <div className="feat-stack">
    {side.map((p, i) => {const Ev = evidence[p.id]; return <motion.article className="feat small" key={p.id} {...inView(.08 + i * .08)}>
     <div className="feat-media pad"><Ev/></div>
     <div className="feat-body">
      <div className="feat-meta"><TypeChip cat={p.category} small/><span className="mono">{p.date}</span></div>
      <h3>{p.name}</h3>
      <div className="feat-links">
       <button className="btn small primary" onClick={() => openProject(p.id)}>Case study</button>
       {p.codeUrl && <a className="btn small" href={p.codeUrl} target="_blank" rel="noreferrer">Code ↗</a>}
      </div>
     </div>
    </motion.article>;})}
   </div>
  </div>
 </div>;
}

/* ---------- Catalog: index + detail ---------- */
// One block of notes, every point shown.
function Block({title, items}) {
 return <div className="nblock"><h4>{title}</h4><ul>{items.map(n => <li key={n}>{n}</li>)}</ul></div>;
}

function Detail({p}) {
 const Ev = evidence[p.id], cs = caseStudies[p.id];
 const [copied, setCopied] = useState(false);
 const copy = () => {navigator.clipboard?.writeText(`${location.origin}${location.pathname}#projects/${p.id}`).then(() => {setCopied(true); setTimeout(() => setCopied(false), 1500);}).catch(() => {});};
 return <article className="detail">
  <AnimatePresence mode="popLayout" initial={false}>
   <motion.div key={p.id} className="detail-media" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} transition={{duration: .22}}>
    {Ev ? <Ev caption={false}/> : <div className="detail-plate"><span className="plate-icon" aria-hidden="true">{p.icon}</span><span className="mono caps">No. {no(p)}</span><span className="plate-sub">{p.subtitle}</span></div>}
   </motion.div>
  </AnimatePresence>
  <div className="detail-head">
   <div className="detail-meta"><span className="mono caps">No. {no(p)}</span><TypeChip cat={p.category}/>{p.date && <span>{p.date}</span>}
    <button className="copy-link" onClick={copy}>{copied ? 'Copied ✓' : 'Copy link'}</button></div>
   <h3>{p.name}</h3>
   <p className="detail-sub">{p.subtitle}</p>
   {(p.liveUrl || p.codeUrl || p.videoUrl) && <div className="detail-links">
    {p.liveUrl && <a className="btn primary small" href={p.liveUrl} target="_blank" rel="noreferrer">Live demo ↗</a>}
    {p.codeUrl && <a className="btn small" href={p.codeUrl} target="_blank" rel="noreferrer">View code ↗</a>}
    {p.videoUrl && <a className="btn small" href={p.videoUrl} target="_blank" rel="noreferrer">Watch demo ↗</a>}
   </div>}
  </div>
  <motion.div key={p.id} className="detail-body" initial={{opacity: .3}} animate={{opacity: 1}} transition={{duration: .2}}>
   <p className="detail-desc">{p.description}</p>
   {p.metric && <div className="detail-metric"><strong className="mono">{p.metric}</strong><span>{p.metricLabel}</span></div>}
   {(cs || [['Highlights', p.notes]]).map(([t, items]) => <Block key={p.id + t} title={t} items={items}/>)}
   <h4>Tech stack</h4>
   <div className="detail-tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div>
  </motion.div>
 </article>;
}

// Project globe (after MotionSites "Sphere Gallery" + "VHS Archive"): projects sit on a
// Fibonacci sphere that drifts until touched and spins with momentum when dragged. Hover
// shows a caption; clicking grows a full detail sheet out of the card.
const PERSP = 900;
function Globe() {
 const [filter, setFilter] = useState('All'), [hover, setHover] = useState(null), [open, setOpen] = useState(null), [rect, setRect] = useState(null);
 const stage = useRef(null), cards = useRef({});
 const st = useRef({yaw: .4, pitch: -.18, vy: 0, vp: 0, drag: null, moved: 0, auto: true, idle: 0, push: 0, filter: 'All', open: null});
 st.current.filter = filter; st.current.open = open;
 const pts = useMemo(() => projects.map((p, i) => {
  const N = projects.length, y = 1 - (i + .5) * 2 / N, r = Math.sqrt(1 - y * y), a = Math.PI * (3 - Math.sqrt(5)) * i;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
 }), []);
 useEffect(() => {
  const reduce = reducedMotion(); let raf;
  const frame = () => {
   const s = st.current, el = stage.current;
   if (el) {
    if (!s.drag) {s.vy *= .94; s.vp *= .94; if (s.auto && !reduce && !s.open) s.yaw += .0022;}
    if (!s.drag && !s.auto && performance.now() - s.idle > 6000) s.auto = true;
    s.yaw += s.vy; s.pitch = Math.max(-1.1, Math.min(1.1, s.pitch + s.vp));
    s.push += ((s.open ? 1 : 0) - s.push) * .12;
    const w = el.clientWidth, h = el.clientHeight, R = (w < 640 ? Math.min(w * .48, h * .38) : Math.min(w * .4, h * .42)) * (1 + s.push * .35);
    const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
    projects.forEach((p, i) => {
     const c = cards.current[p.id]; if (!c) return;
     const [x, y, z] = pts[i];
     const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
     const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
     const zp = z2 * R, k = PERSP / (PERSP - zp), depth = (z2 + 1) / 2;
     const match = s.filter === 'All' || p.category === s.filter;
     c.style.transform = `translate(-50%,-50%) translate3d(${(x1 * R * k).toFixed(1)}px,${(y2 * R * k).toFixed(1)}px,0) scale(${(k * (match ? 1 : .7)).toFixed(3)})`;
     c.style.zIndex = String(1000 + Math.round(zp));
     c.style.opacity = String(((match ? .25 + .75 * depth : .08) * (1 - s.push * .85)).toFixed(3));
     c.style.filter = depth < .4 ? `blur(${((.4 - depth) * 5).toFixed(1)}px)` : 'none';
     c.tabIndex = match ? 0 : -1;
    });
   }
   raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
 }, []);
 const down = e => {const s = st.current; s.drag = {x: e.clientX, y: e.clientY}; s.moved = 0; s.auto = false; s.vy = s.vp = 0;};
 const move = e => {
  const s = st.current; if (!s.drag) return;
  const dx = e.clientX - s.drag.x, dy = e.clientY - s.drag.y; s.drag = {x: e.clientX, y: e.clientY}; s.moved += Math.abs(dx) + Math.abs(dy);
  s.vy = dx * .0045; s.vp = -dy * .0035; s.yaw += s.vy; s.pitch += s.vp;
 };
 const up = () => {const s = st.current; s.drag = null; s.idle = performance.now();};
 const openCard = (p, el) => {
  if (st.current.moved > 6) return;
  const r = (el || cards.current[p.id]).getBoundingClientRect();
  setRect({x: r.left + r.width / 2 - innerWidth / 2, y: r.top + r.height / 2 - innerHeight / 2, w: r.width});
  setOpen(p.id); lockScroll(true); history.replaceState(null, '', `#projects/${p.id}`); track('project_select', p.name);
 };
 const close = () => {
  const c = open && cards.current[open]; if (c) {const r = c.getBoundingClientRect(); setRect({x: r.left + r.width / 2 - innerWidth / 2, y: r.top + r.height / 2 - innerHeight / 2, w: r.width});}
  setOpen(null); lockScroll(false); history.replaceState(null, '', '#projects');
 };
 const list = projects.filter(p => filter === 'All' || p.category === filter);
 const step = d => {const i = list.findIndex(p => p.id === open); const n = list[(i + d + list.length) % list.length]; setOpen(n.id); history.replaceState(null, '', `#projects/${n.id}`);};
 useEffect(() => {
  const ev = e => {setFilter('All'); const p = byId(e.detail); if (p) setTimeout(() => openCard(p), 50);};
  addEventListener('dex:open', ev);
  const hash = location.hash.match(/^#projects\/([\w-]+)/);
  if (hash && byId(hash[1])) setTimeout(() => {document.getElementById('catalog')?.scrollIntoView({block: 'center'}); setTimeout(() => openCard(byId(hash[1])), 500);}, 400);
  return () => removeEventListener('dex:open', ev);
 }, []);
 useEffect(() => {
  if (!open) return;
  const key = e => {if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);};
  addEventListener('keydown', key); return () => removeEventListener('keydown', key);
 }, [open, filter]);
 const hp = hover && byId(hover), op = open && byId(open);
 const modalW = typeof innerWidth !== 'undefined' ? Math.min(960, innerWidth - 32) : 960;
 const from = rect ? {x: rect.x, y: rect.y, scale: rect.w / modalW, opacity: 0} : {scale: .9, opacity: 0};
 return <div id="catalog" className="globe-wrap">
  <div className="globe-bar">
   <LayoutGroup id="types">
    <div className="cat-filters" role="group" aria-label="Filter by type">{filters.map(f => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
     {filter === f && <motion.span layoutId="cat-filter" className="cat-filter-bg" transition={{duration: .16, ease: 'easeOut'}}/>}
     <span>{f}</span><span className="mono">{f === 'All' ? projects.length : projects.filter(q => q.category === f).length}</span></button>)}</div>
   </LayoutGroup>
   <span className="globe-hint mono">Drag to spin · Click a project</span>
  </div>
  <div className="globe" ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}>
   <svg className="globe-hud" viewBox="0 0 400 400" aria-hidden="true">
    <circle cx="200" cy="200" r="196" className="gh a"/><circle cx="200" cy="200" r="170" className="gh b"/>
    <ellipse cx="200" cy="200" rx="196" ry="56" className="gh c"/><ellipse cx="200" cy="200" rx="56" ry="196" className="gh c"/>
   </svg>
   <div className="globe-core" aria-hidden="true"/>
   {projects.map(p => <button key={p.id} ref={el => (cards.current[p.id] = el)} className={'gcard type-' + typeKey(p.category) + (p.id === 'sinbad' ? ' has-shot' : '')}
    aria-label={`${p.name}, ${p.category}. Open project`} onClick={e => openCard(p, e.currentTarget)}
    onPointerEnter={() => setHover(p.id)} onPointerLeave={() => setHover(h => (h === p.id ? null : h))} onFocus={() => setHover(p.id)}>
    {p.id === 'sinbad' ? <img src={`${base}images/proj-sinbad.jpg`} alt="" draggable="false"/> : <span className="gcard-icon" aria-hidden="true">{p.icon}</span>}
    <span className="gcard-meta"><span className="mono caps">{no(p)}</span><i className={'dot type-' + typeKey(p.category)}/></span>
    <strong>{p.name}</strong>
   </button>)}
   <div className="globe-caption" aria-live="polite">
    <AnimatePresence mode="popLayout" initial={false}>
     <motion.div key={hp ? hp.id : 'none'} initial={{y: '110%', opacity: 0}} animate={{y: 0, opacity: 1}} exit={{y: '-110%', opacity: 0}} transition={{duration: .35, ease}}>
      {hp ? <><strong>{hp.name}</strong><span>{hp.category}{hp.date ? `, ${hp.date}` : ''}</span></> : <span className="mono">{list.length} projects in the PC</span>}
     </motion.div>
    </AnimatePresence>
   </div>
  </div>

  {createPortal(<AnimatePresence>
   {op && <motion.div key="backdrop" className="sheet-backdrop" onClick={close} initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} transition={{duration: .35}}/>}
   {op && <motion.div key="sheet" className="sheet" role="dialog" aria-modal="true" aria-label={op.name} data-lenis-prevent
    initial={from} animate={{x: 0, y: 0, scale: 1, opacity: 1}} exit={from} transition={{duration: .55, ease: [.76, 0, .18, 1], opacity: {duration: .25}}}>
    <div className="sheet-bar">
     <button className="sheet-close" onClick={close}>Close <span className="mono">Esc</span></button>
     <span className="mono caps">PC · {String(list.findIndex(p => p.id === open) + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
     <div className="sheet-nav"><button onClick={() => step(-1)} aria-label="Previous project">←</button><button onClick={() => step(1)} aria-label="Next project">→</button></div>
    </div>
    <AnimatePresence mode="wait" initial={false}>
     <motion.div key={op.id} className="sheet-body" initial={{opacity: 0, y: 24}} animate={{opacity: 1, y: 0, transition: {delay: .15, duration: .45, ease}}} exit={{opacity: 0, y: -12, transition: {duration: .15}}}>
      <Detail p={op}/>
     </motion.div>
    </AnimatePresence>
   </motion.div>}
  </AnimatePresence>, document.body)}
 </div>;
}

export default function FieldNotes() {
 return <section id="projects" className="sec">
  <SectionHead title="Projects" note="Every project lives in the PC sphere. Spin it, then open one."/>
  <Globe/>
 </section>;
}
