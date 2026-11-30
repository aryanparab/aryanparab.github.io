import React, {useEffect, useRef, useState} from 'react';

// An original, hand-coded Rotom-style Dex: a red device body with a bolt antenna,
// a pale screen face, two hovering side panels and little feet.
export function Rotom({size = 120, mood = 'idle', look = {x: 0, y: 0}, className = ''}) {
 const lx = Math.max(-1, Math.min(1, look.x)) * 4, ly = Math.max(-1, Math.min(1, look.y)) * 3;
 return <svg className={'rotom ' + mood + ' ' + className} width={size} height={size * 1.05} viewBox="0 0 200 210" aria-hidden="true">
  <defs>
   <linearGradient id="rt-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9311f"/><stop offset="1" stopColor="#b82315"/></linearGradient>
   <linearGradient id="rt-screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff"/><stop offset="1" stopColor="#f1f4f4"/></linearGradient>
  </defs>
  {/* shadow */}
  <ellipse className="rt-shadow" cx="100" cy="202" rx="40" ry="5" fill="#1c1f21" opacity=".14"/>
  <g className="rt-float">
   {/* side panels */}
   <g className="rt-arm rt-arm-l">
    <path d="M44 92 L10 70 Q4 68 6 76 L18 128 Q20 134 26 131 L48 118 Z" fill="url(#rt-body)" stroke="#8f1a0f" strokeWidth="2.5" strokeLinejoin="round"/>
    <circle cx="22" cy="104" r="6" fill="#f1f4f4" stroke="#8f1a0f" strokeWidth="2"/>
   </g>
   <g className="rt-arm rt-arm-r">
    <path d="M156 92 L190 66 Q197 63 195 72 L184 126 Q182 133 175 130 L152 118 Z" fill="url(#rt-body)" stroke="#8f1a0f" strokeWidth="2.5" strokeLinejoin="round"/>
    <circle cx="179" cy="100" r="6" fill="#f1f4f4" stroke="#8f1a0f" strokeWidth="2"/>
   </g>
   {/* body */}
   <path d="M62 52 L98 8 Q102 3 104 10 L112 40 L140 50 Q160 58 160 80 L160 150 Q160 168 142 168 L58 168 Q40 168 40 150 L40 76 Q40 58 62 52 Z" fill="url(#rt-body)" stroke="#8f1a0f" strokeWidth="3" strokeLinejoin="round"/>
   <path className="rt-spark" d="M100 6 L104 22 L98 22 L102 36" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
   {/* body dots */}
   <circle cx="56" cy="74" r="3" fill="#8f1a0f"/><circle cx="146" cy="74" r="3" fill="#8f1a0f"/>
   {/* face */}
   <rect x="58" y="66" width="84" height="84" rx="14" fill="url(#rt-screen)" stroke="#8f1a0f" strokeWidth="3"/>
   <g className="rt-eyes">
    <g className="rt-eye"><ellipse cx="82" cy="98" rx="11" ry="13" fill="#1c1f21" stroke="#1c1f21" strokeWidth="2.5"/><circle cx={82 + lx} cy={98 + ly} r="5" fill="#1c1f21"/><circle cx={84 + lx} cy={94 + ly} r="2.4" fill="#fff"/></g>
    <g className="rt-eye"><ellipse cx="118" cy="98" rx="11" ry="13" fill="#1c1f21" stroke="#1c1f21" strokeWidth="2.5"/><circle cx={118 + lx} cy={98 + ly} r="5" fill="#1c1f21"/><circle cx={120 + lx} cy={94 + ly} r="2.4" fill="#fff"/></g>
   </g>
   <path className="rt-mouth" d={mood === 'think' ? 'M90 128 Q100 124 110 128' : 'M86 124 Q100 140 114 124 Z'} fill={mood === 'think' ? 'none' : '#b82315'} stroke="#1c1f21" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"/>
   {/* feet */}
   <path d="M76 168 L72 186 Q72 190 77 190 L86 190 L86 168" fill="#b82315" stroke="#8f1a0f" strokeWidth="2.5" strokeLinejoin="round"/>
   <path d="M124 168 L128 186 Q128 190 123 190 L114 190 L114 168" fill="#b82315" stroke="#8f1a0f" strokeWidth="2.5" strokeLinejoin="round"/>
  </g>
 </svg>;
}

export function useLook(ref) {
 const [look, setLook] = useState({x: 0, y: 0});
 useEffect(() => {
  const move = e => {
   const r = ref.current?.getBoundingClientRect(); if (!r) return;
   setLook({x: (e.clientX - (r.left + r.width / 2)) / 260, y: (e.clientY - (r.top + r.height / 2)) / 260});
  };
  addEventListener('pointermove', move); return () => removeEventListener('pointermove', move);
 }, []);
 return look;
}

