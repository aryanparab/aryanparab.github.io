import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence, LayoutGroup, motion} from 'motion/react';
import {projects} from '../data.js';
import {track} from '../analytics.js';
import {ease, scrollToId} from './motion.jsx';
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
   <h4>What it does</h4><p>{p.description}</p>
   {p.metric && <div className="detail-metric"><strong className="mono">{p.metric}</strong><span>{p.metricLabel}</span></div>}
   {(cs || [['Field notes', p.notes]]).map(([t, items]) => <div key={t}><h4>{t}</h4><ul>{items.map(n => <li key={n}>{n}</li>)}</ul></div>)}
   <h4>Tech stack</h4>
   <div className="detail-tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div>
  </motion.div>
 </article>;
}

function Catalog() {
 const [filter, setFilter] = useState('All'), [id, setId] = useState(projects[0].id);
 const [narrow, setNarrow] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(max-width: 899px)').matches);
 const list = projects.filter(p => filter === 'All' || p.category === filter);
 const project = list.find(p => p.id === id) || list[0];
 const rows = useRef({});
 const select = (pid, push = true) => {setId(pid); if (push) history.replaceState(null, '', `#projects/${pid}`);};
 useEffect(() => {
  const mq = matchMedia('(max-width: 899px)'); const on = () => setNarrow(mq.matches); mq.addEventListener('change', on);
  const open = e => {setFilter('All'); select(e.detail);};
  addEventListener('dex:open', open);
  const hash = location.hash.match(/^#projects\/([\w-]+)/);
  if (hash && byId(hash[1])) {setId(hash[1]); setTimeout(() => document.getElementById('catalog')?.scrollIntoView({block: 'start'}), 400);}
  return () => {mq.removeEventListener('change', on); removeEventListener('dex:open', open);};
 }, []);
 const setType = f => {setFilter(f); const first = projects.find(p => f === 'All' || p.category === f); first && select(first.id, false);};
 const key = e => {
  const i = list.indexOf(project); const d = {ArrowDown: 1, ArrowUp: -1}[e.key]; if (!d) return;
  e.preventDefault(); const n = list[i + d]; if (n) {select(n.id); rows.current[n.id]?.focus();}
 };
 return <div id="catalog" className="catalog">
  <div className="cat-head">
   <div><h3>All projects</h3><span className="mono caps cat-pc">PC · Box 1</span></div>
   <LayoutGroup id="types">
    <div className="cat-filters" role="group" aria-label="Filter by type">{filters.map(f => <button key={f} aria-pressed={filter === f} onClick={() => setType(f)}>
     {filter === f && <motion.span layoutId="cat-filter" className="cat-filter-bg" transition={{duration: .16, ease: 'easeOut'}}/>}
     <span>{f}</span><span className="mono">{f === 'All' ? projects.length : projects.filter(p => p.category === f).length}</span></button>)}</div>
   </LayoutGroup>
  </div>
  <div className="cat-body">
   <div className="cat-index" role="listbox" aria-label={`${filter} projects, ${list.length}`} onKeyDown={key}>
    <p className="cat-count mono">{list.length} {list.length === 1 ? 'entry' : 'entries'} · {filter}</p>
    {list.map(p => {
     const on = p.id === project.id;
     return <React.Fragment key={p.id}>
      <button ref={el => (rows.current[p.id] = el)} role="option" aria-selected={on} tabIndex={on ? 0 : -1} aria-expanded={narrow ? on : undefined}
       className={'cat-row ' + (on ? 'on' : '')} onClick={() => {select(p.id); track('project_select', p.name);}}>
       {on && <motion.span layoutId="cat-cursor" className="cat-cursor" transition={{type: 'spring', stiffness: 520, damping: 40}}><i/><i/></motion.span>}
       <span className="mono caps cat-no">{no(p)}</span><strong>{p.name}</strong><TypeChip cat={p.category} small/>
      </button>
      {narrow && <AnimatePresence initial={false}>{on && <motion.div className="cat-inline" initial={{height: 0, opacity: 0}} animate={{height: 'auto', opacity: 1}} exit={{height: 0, opacity: 0}} transition={{duration: .24, ease}}><Detail p={p}/></motion.div>}</AnimatePresence>}
     </React.Fragment>;
    })}
   </div>
   {!narrow && <div className="cat-detail"><Detail p={project}/></div>}
  </div>
 </div>;
}

export default function FieldNotes() {
 return <section id="projects" className="sec">
  <SectionHead title="Projects" note="Selected work first, then every project in the PC."/>
  <Featured/>
  <Catalog/>
 </section>;
}
