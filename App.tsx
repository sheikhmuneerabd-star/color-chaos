import React, {useCallback, useEffect, useState} from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {levels} from './src/game/levels/levels';
import {claim, Daily, dailyLevel, parseDaily, today} from './src/game/systems/daily';
import GameScreen, {Mode} from './src/screens/GameScreen';
import HomeScreen from './src/screens/HomeScreen';
import LevelScreen from './src/screens/LevelScreen';
import SplashScreen from './src/screens/SplashScreen';
import * as storage from './src/services/storage';

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const [stars, setStars] = useState<number[] | null>(null);
  const [daily, setDaily] = useState<Daily | null>(null);
  const [cleared, setCleared] = useState<number[] | null>(null);
  const [screen, setScreen] = useState<'home' | 'levels' | 'game'>('home');
  const [game, setGame] = useState({level: 0, mode: 'classic' as Mode, day: 0});

  useEffect(() => {
    storage.loadStars().then(setStars);
    storage.loadDaily().then(setDaily);
    storage.loadChallenge().then(setCleared);
  }, []);

  const finish = useCallback(() => setSplashDone(true), []);
  const goHome = useCallback(() => setScreen('home'), []);
  const goLevels = useCallback(() => setScreen('levels'), []);

  const start = (level: number, mode: Mode, day = 0) => {
    setGame({level, mode, day});
    setScreen('game');
  };

  const render = () => {
    if (!splashDone || !stars || !daily || !cleared) {
      return <SplashScreen onDone={finish} />;
    }

    const win = (n: number, earned: number) => {
      if (game.mode === 'daily') {
        const result = claim(daily, game.day);
        setDaily(result.daily);
        storage.saveDaily(result.daily);
        return result.reward;
      }
      if (game.mode === 'challenge') {
        if (cleared[n]) {
          return 0;
        }
        const next = [...cleared];
        next[n] = 1;
        setCleared(next);
        storage.saveChallenge(next);
        return 20;
      }
      const next = [...stars];
      const old = next[n] || 0;
      next[n] = Math.max(old, earned);
      setStars(next);
      storage.saveStars(next);
      return (next[n] - old) * 10;
    };

    const reset = () => {
      const empty = parseDaily(null);
      setStars([]);
      setDaily(empty);
      setCleared([]);
      storage.saveStars([]);
      storage.saveDaily(empty);
      storage.saveChallenge([]);
    };

    if (screen === 'levels') {
      return (
        <LevelScreen
          stars={stars}
          onSelect={n => start(n, 'classic')}
          onBack={goHome}
        />
      );
    }
    if (screen === 'game') {
      return (
        <GameScreen
          startLevel={game.level}
          mode={game.mode}
          onWin={win}
          onExit={game.mode === 'classic' ? goLevels : goHome}
        />
      );
    }

    const day = today();
    // pehla challenge level jo abhi jeeta nahi
    let nextChallenge = 3;
    while (cleared[nextChallenge] && nextChallenge < levels.length - 1) {
      nextChallenge++;
    }

    return (
      <HomeScreen
        coins={
          daily.bonus +
          stars.reduce((sum, s) => sum + (s || 0) * 10, 0) +
          cleared.reduce((sum, c) => sum + (c ? 20 : 0), 0)
        }
        streak={daily.last >= day - 1 ? daily.streak : 0}
        dailyDone={daily.last === day}
        onPlay={goLevels}
        onDaily={() => start(dailyLevel(day), 'daily', day)}
        onChallenge={() => start(nextChallenge, 'challenge')}
        onReset={reset}
      />
    );
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      {render()}
    </SafeAreaProvider>
  );
}