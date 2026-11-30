import React, {useEffect, useRef, useState} from 'react';
import {motion, useInView} from 'motion/react';
import {education, coursework} from './dex-data.js';
import {scrollToId} from './motion.jsx';
import {SectionHead} from './Sections.jsx';
const base = import.meta.env.BASE_URL;
const openProject = id => {dispatchEvent(new CustomEvent('dex:open', {detail: id})); setTimeout(() => scrollToId('catalog'), 40);};

const entries = [['origin', 'Origin'], ['work', 'How I work'], ['off', 'Off the clock']];

// Route drawn once as the map enters view; each city label appears as the line reaches it.
const ROUTE = 'M70 210 C 190 80, 320 250, 450 150 S 650 60, 730 110';
function RouteMap() {
 const ref = useRef(null);
 const seen = useInView(ref, {once: true, amount: .5});
 return <svg ref={ref} className="journal-map" viewBox="0 0 800 280" role="img" aria-label="Route from Mumbai (2019) to Los Angeles (2025)">
  <g className="contours" aria-hidden="true">
   {[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx="250" cy="170" rx={60 + i * 34} ry={30 + i * 18}/>)}
   {[0, 1, 2, 3].map(i => <ellipse key={'b' + i} cx="640" cy="120" rx={44 + i * 30} ry={22 + i * 16}/>)}
  </g>
  <path d={ROUTE} className="route-ghost"/>
  <motion.path d={ROUTE} className="route-ink" initial={{pathLength: 0}} animate={seen ? {pathLength: 1} : undefined} transition={{duration: 1.6, ease: [.6, 0, .2, 1]}}/>
  {[[70, 210, 'Mumbai', '2019 · B.E., Deloitte', 0, 46], [730, 110, 'Los Angeles', '2025 · USC', 1.45, -44]].map(([x, y, city, sub, d, dy]) => <motion.g key={city}
   initial={{opacity: 0, y: 6}} animate={seen ? {opacity: 1, y: 0} : undefined} transition={{duration: .3, delay: d}}>
   <circle cx={x} cy={y} r="7" className="city-dot"/>
   <text x={x} y={y + dy} textAnchor="middle" className="city">{city}</text>
   <text x={x} y={y + dy + 22} textAnchor="middle" className="city-sub">{sub}</text>
  </motion.g>)}
 </svg>;
}

function Entry({id, i, onSeen, children}) {
 const ref = useRef(null);
 const centre = useInView(ref, {margin: '-40% 0px -50% 0px'});
 useEffect(() => {if (centre) onSeen(i);}, [centre]);
 return <motion.article ref={ref} id={'journal-' + id} className={'jentry jentry-' + id}
  initial={{opacity: 0, y: 10}} whileInView={{opacity: 1, y: 0}} viewport={{once: true, margin: '0px 0px -10% 0px'}} transition={{duration: .45}}>
  {children}
 </motion.article>;
}

export default function About() {
 const [active, setActive] = useState(0);
 const [usc, tsec] = education;
 return <section id="about" className="sec">
  <SectionHead title="About" note="Field journal: where I’m from, how I work, and what I do off the clock."/>
  <div className="journal">
   <nav className="journal-tabs" aria-label="Journal entries">
    {entries.map(([id, label], i) => <a key={id} href={'#journal-' + id} className={active === i ? 'on' : ''} aria-current={active === i ? 'true' : undefined}
     onClick={e => {e.preventDefault(); scrollToId('journal-' + id);}}><span className="mono">{String(i + 1).padStart(2, '0')}</span>{label}</a>)}
   </nav>

   <Entry id="origin" i={0} onSeen={setActive}>
    <div className="jtext">
     <span className="jkicker mono">Entry 01 · Mumbai → Los Angeles</span>
     <h3>From Mumbai to Los Angeles</h3>
     <p>I grew up in Mumbai and studied computer engineering at Thadomal Shahani, then spent a year at Deloitte as an analyst, cleaning and clustering enterprise data and presenting it in Power BI. In January 2025 I moved to Los Angeles for a master’s in computer science at USC, and since May 2026 I’ve been in San Jose as a Generative AI Software Engineering Intern at Cadence. I graduate in December 2026 and am looking for full-time roles starting January 2027.</p>
    </div>
    <div className="jvisual"><RouteMap/>
     <ol className="jroute-legend" aria-hidden="true"><li><i/><strong>Mumbai</strong><span className="mono">2019 · B.E., Deloitte</span></li><li><i/><strong>Los Angeles</strong><span className="mono">2025 · USC</span></li></ol>
    </div>
   </Entry>

   <Entry id="work" i={1} onSeen={setActive}>
    <div className="jtext">
     <span className="jkicker mono">Entry 02 · How I work</span>
     <h3>Problems you can measure</h3>
     <p>I like problems where you can tell whether the answer got better: is the model hallucinating less, is the query faster, does the game state stay consistent? Three places that shows up:</p>
     <ul className="jlinks">
      <li><button onClick={() => scrollToId('role-1')}><span>Evaluating LLMs</span><em>USC Marshall research →</em></button></li>
      <li><button onClick={() => openProject('leveldb')}><span>Making systems faster</span><em>LevelDB, up to 31.2× on selective IoT queries →</em></button></li>
      <li><button onClick={() => openProject('sinbad')}><span>Building reliable AI features</span><em>Sinbad AI →</em></button></li>
     </ul>
     <div className="jschools">
      {[usc, tsec].map(e => <div key={e.name}><strong>{e.name}</strong><span>{e.degree} · {e.score}</span><span className="mono">{e.dates}</span></div>)}
     </div>
     <details className="jcourses"><summary>Graduate coursework</summary><p>{coursework.join(' · ')}</p></details>
    </div>
   </Entry>

   <Entry id="off" i={2} onSeen={setActive}>
    <figure className="jphoto">
     <img src={`${base}images/aryan-cityhall.jpg`} alt="Aryan on the steps of San Francisco City Hall, a Riolu plush clipped to his backpack" width="1100" height="1467" loading="lazy"/>
     <figcaption>San Francisco City Hall — note the Riolu.</figcaption>
    </figure>
    <div className="jtext">
     <span className="jkicker mono">Entry 03 · Off the clock</span>
     <h3>Lucario, football, and old stories</h3>
     <p>Lucario is my favourite Pokémon — that’s its pre-evolution, Riolu, clipped to my backpack. Off the clock it’s football (Real Madrid), history and mythology with the Mahabharata above everything, and Pokémon Legends: Arceus — my favourite game, and where this journal comes from.</p>
     <div className="jsprites" aria-hidden="true">
      <img src={`${base}sprites/riolu.png`} alt="" width="96" height="96"/><span>→</span><img src={`${base}sprites/team/lucario.png`} alt="" width="96" height="96"/>
     </div>
    </div>
   </Entry>
  </div>
 </section>;
}
