import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GameProvider, useGame } from './context/GameContext';
import Layout from './components/Layout';
import Onboarding from './pages/Onboarding';
import Village from './pages/Village';
import City from './pages/City';
import Battle from './pages/Battle';
import Hero from './pages/Hero';
import Clan from './pages/Clan';
import About from './pages/About';
import Settings from './pages/Settings';
import Shipyard from './pages/Shipyard';
import SplashScreen from './components/SplashScreen';

// Component that consumes useGame must be inside GameProvider
const MainContent = () => {
  const { isRegistered } = useGame();
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (!isRegistered) {
    return <Onboarding />;
  }

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Village />} />
          <Route path="city" element={<City />} />
          <Route path="battle" element={<Battle />} />
          <Route path="hero" element={<Hero />} />
          <Route path="clan" element={<Clan />} />
          <Route path="shipyard" element={<Shipyard />} />
          <Route path="about" element={<About />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

const App: React.FC = () => {
  return (
    <GameProvider>
      <MainContent />
    </GameProvider>
  );
};

export default App;