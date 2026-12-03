export const catchable = [{id:'riolu',name:'Riolu',type:'Fighting'},{id:'gible',name:'Gible',type:'Dragon · Ground'},{id:'eevee',name:'Eevee',type:'Normal'}];
export const collectionKey='aryan-catch-party-v1';
export function readCollection(value){try{const list=JSON.parse(value);return Array.isArray(list)?[...new Set(list.filter(id=>catchable.some(p=>p.id===id)))]:[];}catch{return [];}}
export function nextEncounter(caught,random=Math.random){const missing=catchable.filter(p=>!caught.includes(p.id));const pool=missing.length?missing:catchable;return pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];}
// A release over the target counts, as does an upward throw aimed through it.
export function throwHits(start,end,rect){
 const inside=p=>p.x>=rect.left&&p.x<=rect.right&&p.y>=rect.top&&p.y<=rect.bottom;
 if(inside(end))return true;
 const dx=end.x-start.x,dy=end.y-start.y;
 if(dy>=-12)return false;
 const y=(rect.top+rect.bottom)/2,t=(y-start.y)/dy;
 const x=start.x+dx*t;
 return t>0&&t<=8&&x>=rect.left&&x<=rect.right;
}
