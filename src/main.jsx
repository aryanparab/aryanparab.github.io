import React, {useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {MotionConfig} from 'motion/react';
import './style.css';
import {startAnalytics} from './analytics.js';
import CatchGame from './CatchGame.jsx';
import Pokedex from './dex/Pokedex.jsx';
import FieldNotes from './dex/FieldNotes.jsx';
import AskRotom from './dex/AskRotom.jsx';
import {Header, Experience, Skills, Contact} from './dex/Sections.jsx';
import About from './dex/About.jsx';
import DepthBG from './dex/DepthBG.jsx';
import {useSmoothScroll} from './dex/motion.jsx';

function App() {
 useEffect(startAnalytics, []);
 useSmoothScroll();
 return <MotionConfig reducedMotion="user">
  <DepthBG/>
  <a className="skip" href="#experience">Skip to content</a>
  <Header/>
  <main>
   <Pokedex/>
   <Experience/>
   <FieldNotes/>
   <Skills/>
   <About/>
   <Contact/>
  </main>
  <AskRotom/>
  <CatchGame/>
 </MotionConfig>;
}
createRoot(document.getElementById('root')).render(<App/>);
