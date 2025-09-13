import React, { useEffect, useState } from 'react';
import { Game } from './components/Game';
import { MobileBetterGame } from './components/MobileBetterGame';

function App() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);

    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  return isMobile ? <MobileBetterGame /> : <Game />;
}

export default App;
