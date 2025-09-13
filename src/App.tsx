import React, { useEffect, useState } from 'react';
import { Game } from './components/Game';
import { MobileBetterGame } from './components/MobileBetterGame';
import { MultiplayerGame } from './components/MultiplayerGame';
import { MainMenu } from './components/MainMenu';

function App() {
  const [isMobile, setIsMobile] = useState(false);
  const [gameMode, setGameMode] = useState<'menu' | 'single' | 'multiplayer'>('menu');

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);

    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const handleModeSelect = (mode: 'single' | 'multiplayer') => {
    setGameMode(mode);
  };

  // Add back button handler
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && gameMode !== 'menu') {
        setGameMode('menu');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameMode]);

  if (gameMode === 'menu') {
    return <MainMenu onSelectMode={handleModeSelect} />;
  }

  if (gameMode === 'multiplayer') {
    return <MultiplayerGame />;
  }

  // Single player mode
  return isMobile ? <MobileBetterGame /> : <Game />;
}

export default App;
