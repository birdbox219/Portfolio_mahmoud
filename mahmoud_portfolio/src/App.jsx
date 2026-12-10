import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Contact from './pages/Contact';
import { GameStateProvider } from './context/GameStateContext';
import HiddenTerminal from './components/HiddenTerminal';
import Layout from './components/Layout';
import { About, Article, Blog, Missing, Timeline } from './pages/Portfolio';
import GameLauncher from './pages/GameLauncher';
import ProjectDetail from './pages/ProjectDetail';

export default function App() {
  return <GameStateProvider><HashRouter><HiddenTerminal/><Routes><Route path="/" element={<Layout/>}>
    <Route index element={<Home/>}/>
    <Route path="blog" element={<Blog/>}/>
    <Route path="blog/:slug" element={<Article/>}/>
    <Route path="timeline" element={<Timeline/>}/>
    <Route path="about" element={<About/>}/>
    <Route path="contact" element={<Contact/>}/>
    <Route path="projects/:id" element={<ProjectDetail/>}/>
    <Route path="play/:id" element={<GameLauncher/>}/>
    {Object.entries({projects:'blog',profile:'about',skills:'about',log:'timeline',terminal:'contact'}).map(([from,to]) =>
      <Route key={from} path={from} element={<Navigate replace to={'/' + to}/>}/>)}
    <Route path="*" element={<Missing/>}/>
  </Route></Routes></HashRouter></GameStateProvider>;
}
