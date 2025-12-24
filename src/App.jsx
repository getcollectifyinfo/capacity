import { useState, useEffect } from 'react'
import './App.css'
import GameCanvas from './components/GameCanvas'
import SidePanel from './components/SidePanel'
import SettingsMenu from './components/SettingsMenu'

function App() {
  const [isFirePressed, setIsFirePressed] = useState(false);
  const [spacePressTimestamp, setSpacePressTimestamp] = useState(0);
  
  // Game State
  const [gameState, setGameState] = useState('menu'); // menu, waiting, reference, running, finished
  const [gameMode, setGameMode] = useState(null); // 'DICE' or 'ROD'
  const [timeLeft, setTimeLeft] = useState(120);
  
  // Stats
  const [flightFails, setFlightFails] = useState(0);
  const [totalObstacles, setTotalObstacles] = useState(0);
  
  const [diceStats, setDiceStats] = useState({ hits: 0, targets: 0, fails: 0 });
  const [rodStats, setRodStats] = useState({ hits: 0, targets: 0, fails: 0 });

  // Pause & Settings
  const [isPaused, setIsPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    planeSpeed: 0.0008,
    scrollSpeed: 0.1,
    spawnRate: 600,
    taskChangeSpeed: 2000,
    gameDuration: 120
  });

  const togglePause = () => {
      setIsPaused(prev => !prev);
  };

  // --- NEW FIRE HANDLERS ---
  const handleFireStart = () => {
      if (!isPaused && gameState === 'running') {
          setIsFirePressed(true);
          setSpacePressTimestamp(Date.now());
      }
  };

  const handleFireEnd = () => {
      setIsFirePressed(false);
  };
  // -------------------------

  // Handle Keys (Space & Pause)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        if (!e.repeat) {
            handleFireStart();
        }
      }
      
      if (e.code === 'Escape' || e.code === 'KeyP') {
          if (gameState === 'running' || isPaused) {
              togglePause();
          }
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        handleFireEnd();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, isPaused]);

  const handleExitGame = () => {
      setIsPaused(false);
      setGameState('finished');
  };

  const updateSettings = (newSettings) => {
      setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const handleUpdateTaskStats = (newStats) => {
      if (gameMode === 'DICE') {
          setDiceStats(prev => ({
              hits: prev.hits + (newStats.hits || 0),
              targets: prev.targets + (newStats.targets || 0),
              fails: prev.fails + (newStats.fails || 0)
          }));
      } else if (gameMode === 'ROD') {
          setRodStats(prev => ({
              hits: prev.hits + (newStats.hits || 0),
              targets: prev.targets + (newStats.targets || 0),
              fails: prev.fails + (newStats.fails || 0)
          }));
      }
  };

  const startNewGame = () => {
    setGameMode('DICE'); // Always start with DICE
    setTimeLeft(settings.gameDuration); // Use configured duration
    
    // Reset Stats
    setFlightFails(0);
    setTotalObstacles(0);
    setDiceStats({ hits: 0, targets: 0, fails: 0 });
    setRodStats({ hits: 0, targets: 0, fails: 0 });
    
    setIsPaused(false);
    
    setGameState('reference');
    // Reference phase 2 seconds, then running
    setTimeout(() => {
        setGameState('running');
    }, 2000);
  };

  // Timer
  useEffect(() => {
    if (gameState !== 'running' || isPaused) return;

    const interval = setInterval(() => {
        setTimeLeft(prev => {
            // Check for game switch
            if (gameMode === 'DICE' && prev === Math.floor(settings.gameDuration / 2)) {
                setGameMode('ROD');
            }

            if (prev <= 1) {
                setGameState('finished');
                return 0;
            }
            return prev - 1;
        });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState, isPaused, gameMode, settings.gameDuration]);

  const handleRestart = () => {
      // Full reload to clear all states cleanly
      window.location.reload();
  };

  return (
    <div className="container">
      {gameState === 'menu' && (
          <div style={{
              position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
              backgroundColor: '#2c3e50', zIndex: 1000,
              display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '20px'
          }}>
              <h1 style={{ color: 'white', fontSize: '48px', marginBottom: '40px' }}>CAPACITY GAME</h1>
              <button 
                  onClick={startNewGame}
                  style={{
                      padding: '20px 60px', fontSize: '24px', fontWeight: 'bold',
                      backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '10px',
                      cursor: 'pointer'
                  }}
              >
                  START GAME
              </button>
              <button 
                  onClick={() => setShowSettings(true)}
                  style={{
                      padding: '15px 40px', fontSize: '20px', fontWeight: 'bold',
                      backgroundColor: '#34495e', color: 'white', border: 'none', borderRadius: '10px',
                      cursor: 'pointer'
                  }}
              >
                  SETTINGS
              </button>
          </div>
      )}

      {showSettings && (
          <SettingsMenu 
              settings={settings}
              onUpdateSettings={updateSettings}
              onClose={() => setShowSettings(false)}
          />
      )}
      <div className="left-panel">
        <GameCanvas 
            gameState={gameState} 
            isPaused={isPaused}
            settings={settings}
            flightFails={flightFails}
            totalObstacles={totalObstacles}
            onFail={() => setFlightFails(prev => prev + 1)} 
            onObstaclePassed={() => setTotalObstacles(prev => prev + 1)}
            onFireStart={handleFireStart}
            onFireEnd={handleFireEnd}
        />
        <div className="fire-button-container">
          <button 
            className={`fire-button ${isFirePressed ? 'active' : ''}`}
            onMouseDown={() => {
                if (!isPaused && gameState === 'running') {
                    setIsFirePressed(true);
                    setSpacePressTimestamp(Date.now());
                }
            }}
            onMouseUp={() => setIsFirePressed(false)}
            onMouseLeave={() => setIsFirePressed(false)}
          >
            FIRE (SPACE)
          </button>
        </div>
      </div>
      <div className="right-panel">
        <SidePanel 
            lastSpacePressTime={spacePressTimestamp} 
            gameState={gameState}
            gameMode={gameMode}
            timeLeft={timeLeft}
            flightFails={flightFails}
            totalObstacles={totalObstacles}
            diceStats={diceStats}
            rodStats={rodStats}
            currentStats={gameMode === 'DICE' ? diceStats : rodStats}
            isPaused={isPaused}
            settings={settings}
            onRestart={handleRestart}
            onStartGame={startNewGame}
            onTogglePause={togglePause}
            onExitGame={handleExitGame}
            onOpenSettings={() => setShowSettings(true)}
            onUpdateTaskStats={handleUpdateTaskStats}
        />
      </div>
    </div>
  )
}

export default App
