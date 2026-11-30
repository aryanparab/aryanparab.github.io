import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {conversationalReply} from '../rotom-conversation.js';
import {track} from '../analytics.js';
import {scrollToId, ease} from './motion.jsx';
import {Rotom} from './Rotom.jsx';
import {projects, resumes} from '../data.js';
const base = import.meta.env.BASE_URL;

const suggestions = ['What has Aryan built with AI?', 'What does he do at Cadence?', 'What did he win at hackathons?'];
const sectionFor = s => ({about: 'about', experience: 'experience', projects: 'projects', skills: 'about', interests: 'about', coursework: 'about'}[s] || 'entry');
const projectFor = id => projects.find(p => id === p.id || id.startsWith(p.id + '-'));
const openProject = id => {dispatchEvent(new CustomEvent('dex:open', {detail: id})); setTimeout(() => scrollToId('catalog'), 60);};

// A small frosted search bar fixed bottom-right. It grows into a chat panel when used.
export default function AskRotom() {
 const [open, setOpen] = useState(false), [messages, setMessages] = useState([]), [question, setQuestion] = useState(''), [busy, setBusy] = useState(false);
 const log = useRef(null), root = useRef(null);
 const last = [...messages].reverse().find(m => m.role === 'assistant');
 const found = last?.sources?.[0];
 const status = busy ? ['searching', 'Searching field notes…'] : found ? ['found', `Answer found · ${projectFor(found.id)?.name || found.title}`] : ['ready', 'Ready'];
 useEffect(() => {if (log.current) log.current.scrollTo({top: log.current.scrollHeight, behavior: 'smooth'});}, [messages, busy]);
 useEffect(() => {
  if (!open) return;
  const esc = e => e.key === 'Escape' && setOpen(false);
  const away = e => {if (root.current && !root.current.contains(e.target)) setOpen(false);};
  addEventListener('keydown', esc); addEventListener('pointerdown', away);
  return () => {removeEventListener('keydown', esc); removeEventListener('pointerdown', away);};
 }, [open]);
 async function ask(value) {
  const q = (value || question).trim(); if (!q || busy) return;
  setOpen(true); track('rotom_question'); const started = performance.now();
  const history = messages.filter(m => m.role === 'user' || ['rag', 'conversation'].includes(m.mode)).slice(-8).map(m => ({role: m.role, content: m.text}));
  setQuestion(''); setMessages(m => [...m, {role: 'user', text: q}]);
  const social = conversationalReply(q);
  if (social) {track('rotom_success', 'conversation'); setMessages(m => [...m, {role: 'assistant', text: social.answer, sources: [], mode: social.mode}]); return;}
  setBusy(true);
  try {
   const endpoint = import.meta.env.VITE_RAG_API_URL || (import.meta.env.DEV ? '/api/profile' : null);
   if (!endpoint) throw new Error('unconfigured');
   const response = await fetch(endpoint, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({question: q, history}), signal: AbortSignal.timeout(45000)});
   if (!response.ok) {
    const failure = await response.json().catch(() => ({}));
    throw new Error(['AI_NOT_CONFIGURED', 'AI_AUTH_FAILED'].includes(failure.code) ? 'unconfigured' : response.status === 429 || failure.code === 'AI_RATE_LIMIT' ? 'limited' : 'unavailable');
   }
   const data = await response.json();
   if (typeof data.answer !== 'string' || !Array.isArray(data.sources)) throw new Error('unavailable');
   track('rotom_success', 'rag', Math.round(performance.now() - started));
   setMessages(m => [...m, {role: 'assistant', text: data.answer, sources: data.sources, mode: data.mode}]);
  } catch (e) {
   track('rotom_error');
   setMessages(m => [...m, {role: 'assistant', mode: 'unavailable', text: e.message === 'unconfigured' ? 'My Groq connection isn’t ready yet. You can still browse Aryan’s experience and projects.' : e.message === 'limited' ? 'Rotom needs a short break. Try again in a minute.' : 'Rotom couldn’t reach its AI service. Please try again.'}]);
  } finally {setBusy(false);}
 }
 return <motion.div ref={root} className={'rbar ' + (open ? 'open' : '')} layout transition={{type: 'spring', stiffness: 380, damping: 34}}
  initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}}>
  <AnimatePresence initial={false}>{open && <motion.div className="rbar-panel" key="panel" initial={{opacity: 0}} animate={{opacity: 1, transition: {delay: .12}}} exit={{opacity: 0, transition: {duration: .1}}}>
   <div className="rbar-head"><Rotom size={34} mood={busy ? 'think' : 'idle'} className="mini"/><div><strong>Rotom</strong><span className={'rbar-status ' + status[0]}><i aria-hidden="true"/>{status[1]}</span></div>
    <button className="rbar-x" onClick={() => setOpen(false)} aria-label="Close chat">×</button></div>
   <nav className="rbar-shortcuts" aria-label="Shortcuts">
    <button onClick={() => {setOpen(false); scrollToId('projects');}}>Projects</button>
    <button onClick={() => {setOpen(false); scrollToId('experience');}}>Experience</button>
    <a href={`${base}resumes/${resumes.ai.file}`} target="_blank" rel="noreferrer">Résumé ↓</a>
   </nav>
   <div className="rbar-log" ref={log} aria-live="polite">
    <div className="msg assistant"><p>Bzzt! Ask me anything about Aryan’s work, projects or experience.</p></div>
    {messages.map((m, i) => <motion.div key={i} className={'msg ' + m.role} initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} transition={{duration: .35, ease}}>
     <p>{m.text}</p>
     {m.sources?.length > 0 && <div className="cites">{m.sources.map(s => {const p = projectFor(s.id); return <a key={s.id} href={p ? `#projects/${p.id}` : '#' + sectionFor(s.section)} onClick={e => {e.preventDefault(); setOpen(false); p ? openProject(p.id) : scrollToId(sectionFor(s.section));}}>{p ? p.name : s.title} →</a>;})}</div>}
    </motion.div>)}
    {busy && <div className="msg assistant typing" aria-label="Rotom is thinking"><i/><i/><i/></div>}
    {messages.length === 0 && <div className="rbar-sugg">
     <button className="rbar-go" onClick={() => {setOpen(false); openProject('leveldb');}}>Show me a systems project <span aria-hidden="true">→</span></button>
     {suggestions.map(s => <button key={s} onClick={() => ask(s)}>{s}</button>)}</div>}
   </div>
  </motion.div>}</AnimatePresence>
  {!open && <motion.button className="rbar-launch" onClick={() => setOpen(true)} aria-expanded="false" aria-label="Ask Rotom: open the assistant"
   initial={{scale: .9}} animate={{scale: [1, 1.06, 1]}} transition={{duration: .5, delay: 1.4}}>
   <span className="rbar-icon"><Rotom size={28} className="mini blink-once"/></span><span>Ask Rotom</span></motion.button>}
  {open && <form className="rbar-input" onSubmit={e => {e.preventDefault(); ask();}}>
   <span className="rbar-icon"><Rotom size={30} mood={busy ? 'think' : 'idle'} className="mini"/></span>
   <label className="sr-only" htmlFor="rotom-q">Ask Rotom about Aryan</label>
   <input id="rotom-q" value={question} maxLength={600} autoComplete="off" placeholder="Ask about Aryan’s work…"
    autoFocus onChange={e => setQuestion(e.target.value)} disabled={busy}/>
   <button className="rbar-send" aria-label="Send" disabled={busy || !question.trim()}>↑</button>
  </form>}
 </motion.div>;
}
