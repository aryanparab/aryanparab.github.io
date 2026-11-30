import React, {useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {MotionConfig} from 'motion/react';
import './style.css';
import {startAnalytics} from './analytics.js';
import Pokedex from './dex/Pokedex.jsx';
import FieldNotes from './dex/FieldNotes.jsx';
import AskRotom from './dex/AskRotom.jsx';
import {Header, Experience, Contact} from './dex/Sections.jsx';
import About from './dex/About.jsx';
import {useSmoothScroll} from './dex/motion.jsx';

function App() {
 useEffect(startAnalytics, []);
 useSmoothScroll();
 return <MotionConfig reducedMotion="user">
  <a className="skip" href="#projects">Skip to projects</a>
  <Header/>
  <main>
   <Pokedex/>
   <FieldNotes/>
   <Experience/>
   <About/>
   <Contact/>
  </main>
  <AskRotom/>
 </MotionConfig>;
}
createRoot(document.getElementById('root')).render(<App/>);
