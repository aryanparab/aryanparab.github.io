import React,{useEffect,useRef,useState} from 'react';
import {catchable,collectionKey,readCollection,nextEncounter,throwHits} from './catch-logic.js';
import './catch-game.css';
const base=import.meta.env.BASE_URL;
function Pokeball(){return <span className="catch-ball-art" aria-hidden="true"><i/></span>;}
function Grass(){return <svg viewBox="0 0 96 64" aria-hidden="true"><ellipse cx="48" cy="55" rx="42" ry="7" fill="#234c2926"/><g fill="#4d8654" stroke="#315a39" strokeWidth="1.5"><path d="M13 53 5 24 28 40 26 13 44 37 48 8 58 36 77 15 71 42 91 28 83 55Z"/><path d="m24 57-9-22 22 12 7-22 10 22 20-16-7 26Z" fill="#74a76a"/></g></svg>;}
export default function CatchGame(){
 const [caught,setCaught]=useState(()=>{try{return readCollection(localStorage.getItem(collectionKey));}catch{return [];}});
 const [stage,setStage]=useState('idle'),[pokemon,setPokemon]=useState(catchable[0]),[tray,setTray]=useState(false),[rest,setRest]=useState(false),[drag,setDrag]=useState(null),[flight,setFlight]=useState(null),[note,setNote]=useState('');
 const field=useRef(null),target=useRef(null),ball=useRef(null),resultButton=useRef(null),grass=useRef(null),gesture=useRef(null),suppressClick=useRef(false),timers=useRef([]),busy=useRef(false);
 const later=(fn,ms)=>{const id=setTimeout(fn,ms);timers.current.push(id);return id;};
 useEffect(()=>()=>timers.current.forEach(clearTimeout),[]);
 useEffect(()=>{try{localStorage.setItem(collectionKey,JSON.stringify(caught));}catch{}},[caught]);
 useEffect(()=>{
  if(rest||stage!=='idle')return;
  let timer;
  const check=()=>{if(document.hidden||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)){timer=setTimeout(check,12000);return;}setStage('grass');};
  timer=setTimeout(check,caught.length?45000+Math.random()*30000:18000);
  return ()=>clearTimeout(timer);
 },[stage,rest,caught.length]);
 useEffect(()=>{if(stage==='encounter')ball.current?.focus({preventScroll:true});if(stage==='caught')resultButton.current?.focus({preventScroll:true});},[stage]);
 useEffect(()=>{const esc=e=>{if(e.key==='Escape'){close(false);setTray(false);}};addEventListener('keydown',esc);return()=>removeEventListener('keydown',esc);},[]);
 function close(restore=true){timers.current.forEach(clearTimeout);timers.current=[];busy.current=false;gesture.current=null;setDrag(null);setFlight(null);setStage('idle');if(restore)grass.current?.focus({preventScroll:true});}
 function discover(){setPokemon(nextEncounter(caught));setNote('');setFlight(null);setStage('encounter');setTray(false);}
 function complete(hit,end){
  if(busy.current||stage!=='encounter')return;
  busy.current=true;setDrag(null);setFlight(end);setStage('throwing');
  later(()=>{
   if(hit){setCaught(list=>list.includes(pokemon.id)?list:[...list,pokemon.id]);setStage('caught');setNote(`${pokemon.name} was caught!`);}
   else{setStage('encounter');setFlight(null);setNote('Just missed! Aim toward the Pokémon and try again.');}
   busy.current=false;
  },700);
 }
 function autoThrow(){const f=field.current?.getBoundingClientRect(),t=target.current?.getBoundingClientRect();if(f&&t)complete(true,{x:(t.left+t.right)/2-f.left,y:(t.top+t.bottom)/2-f.top});}
 function down(e){if(stage!=='encounter'||e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);gesture.current={x:e.clientX,y:e.clientY};suppressClick.current=false;}
 function move(e){if(!gesture.current)return;const r=field.current.getBoundingClientRect();setDrag({x:e.clientX-r.left,y:e.clientY-r.top});}
 function up(e){
  const start=gesture.current;if(!start)return;gesture.current=null;
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  const end={x:e.clientX,y:e.clientY},moved=Math.hypot(end.x-start.x,end.y-start.y)>12;
  suppressClick.current=true;
  if(!moved){autoThrow();return;}
  const f=field.current.getBoundingClientRect(),t=target.current.getBoundingClientRect();
  complete(throwHits(start,end,t),{x:e.clientX-f.left,y:e.clientY-f.top});
 }
 const active=['encounter','throwing','caught'].includes(stage);
 return <aside className="catch-game" aria-label="Pokémon catch side quest">
  {tray&&<section className="catch-collection" aria-label="Caught Pokémon"><div className="catch-heading"><strong>Your little party</strong><button aria-label="Close collection" onClick={()=>setTray(false)}>×</button></div><p>{caught.length} of 3 discovered</p><div className="catch-party">{catchable.map(p=><div key={p.id} className={caught.includes(p.id)?'':'undiscovered'}><img src={`${base}sprites/catch/${p.id}.png`} width="64" height="64" alt={caught.includes(p.id)?p.name:'Not yet caught'}/><span>{caught.includes(p.id)?p.name:'???'}</span></div>)}</div><button className="catch-action" onClick={()=>{setRest(false);setTray(false);setStage('grass');}}>Find a Pokémon</button><button className="catch-rest" onClick={()=>{setRest(v=>!v);close(false);}}>{rest?'Resume encounters':'Let Pokémon rest'}</button></section>}
  {active&&<section className={'catch-encounter '+stage} aria-label="Wild Pokémon encounter"><div className="catch-heading"><span>Grasslands · Side quest</span><button aria-label="Leave encounter" onClick={()=>close()}>×</button></div><h2>{stage==='caught'?`Gotcha, ${pokemon.name}!`:`A wild ${pokemon.name}!`}</h2><p className="catch-type">{pokemon.type}</p><div className="catch-field" ref={field}>
   <div className="catch-ground"/>
   <div className="catch-target" ref={target}><picture><source media="(prefers-reduced-motion: reduce)" srcSet={`${base}sprites/catch/${pokemon.id}.png`}/><img src={`${base}sprites/catch/${pokemon.id}.gif`} width="112" height="112" alt={pokemon.name} draggable="false"/></picture></div>
   {stage==='caught'?<div className="catch-success" aria-hidden="true">✦ <Pokeball/> ✦</div>:<button ref={ball} className={'catch-throw '+(drag?'dragging':'')+(flight?' in-flight':'')} aria-label="Throw Poké Ball" disabled={stage==='throwing'} style={drag||flight?{left:(drag||flight).x,top:(drag||flight).y}:undefined} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();suppressClick.current=false;autoThrow();}}} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{gesture.current=null;setDrag(null);suppressClick.current=true;}} onClick={()=>{if(suppressClick.current){suppressClick.current=false;return;}autoThrow();}}><Pokeball/></button>}
  </div><p className="catch-instruction" role="status">{stage==='caught'?`${caught.length===3?'Your party is complete!':'Added to your party.'}`:stage==='throwing'?'One… two…':note||'Drag the ball toward the Pokémon, or tap to throw.'}</p>{stage==='caught'&&<button ref={resultButton} className="catch-action" onClick={()=>{close(false);setTray(true);}}>See your party</button>}</section>}
  <div className="catch-dock"><button ref={grass} className={'catch-grass '+(stage==='grass'?'rustling':'')} aria-label={stage==='grass'?'Investigate shaking grass':'Find a wild Pokémon'} onClick={discover} hidden={active||rest}><Grass/>{stage==='grass'&&<span>Something’s moving…</span>}</button><button className="catch-party-toggle" aria-label={`Your Pokémon party: ${caught.length} of 3 caught`} aria-expanded={tray} onClick={()=>{close(false);setTray(v=>!v);}}><Pokeball/><span>{caught.length}/3</span></button></div>
 </aside>;
}
