import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {useEffect, useRef, useState} from 'react';
import {AppState, BackHandler, Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {buzz, play} from '../audio/sounds';
import Tube from '../components/Tube';
import {colors} from '../constants/theme';
import {isSolved, move} from '../game/engine/rules';
import {levels} from '../game/levels/levels';

const puzzle = (n: number) => levels[Math.min(3 + n * 3, 49)];

export default function ChaosScreen({onExit}: {onExit: () => void}) {
  const [count, setCount] = useState(0);
  const [board, setBoard] = useState(puzzle(0));
  const [selected, setSelected] = useState<number | null>(null);
  const [time, setTime] = useState(90);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [paused, setPaused] = useState(false);
  // pehle dekhi hui board par points nahi (aage peeche move se cheating)
  const seen = useRef(new Set<string>());
  const over = time <= 0;

  useEffect(() => {
    AsyncStorage.getItem('chaos').then(
      v => setBest(Number(v) || 0),
      () => {},
    );
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onExit();
      return true;
    });
    const app = AppState.addEventListener('change', s => {
      if (s !== 'active') {
        setPaused(true);
      }
    });
    return () => {
      back.remove();
      app.remove();
    };
  }, [onExit]);

  useEffect(() => {
    if (paused || over) {
      return;
    }
    const id = setInterval(() => setTime(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [paused, over]);

  useEffect(() => {
    if (over && score > best) {
      setBest(score);
      AsyncStorage.setItem('chaos', String(score)).catch(() => {});
    }
  }, [over, score, best]);

  const load = (n: number) => {
    setCount(n);
    setBoard(puzzle(n));
    setSelected(null);
    setCombo(0);
    seen.current.clear();
  };

  const press = (i: number) => {
    if (over || paused) {
      return;
    }
    const next = selected === null ? null : move(board, selected, i);
    if (!next) {
      setSelected(i !== selected && board[i].length ? i : null);
      return;
    }
    const key = JSON.stringify(next);
    const fresh = !seen.current.has(key);
    seen.current.add(key);
    const chain = fresh && board[i].length ? combo + 1 : 0;
    setCombo(chain);
    setScore(s => s + chain * 10);
    setBoard(next);
    setSelected(null);
    buzz(20);
    if (isSolved(next)) {
      play('win');
      setScore(s => s + 100);
      setTime(t => t + 20);
      load(count + 1);
    } else {
      play('move');
    }
  };

  const restart = () => {
    setTime(90);
    setScore(0);
    setPaused(false);
    load(0);
  };

  const button = (label: string, onPress: () => void) => (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>⏱ {Math.max(time, 0)}</Text>
      <Text style={styles.info}>
        Score: {score}   Best: {best}   Combo: x{combo}
      </Text>
      <View style={styles.board}>
        {over || paused ? (
          <Text style={styles.title}>{over ? 'Time khatam!' : 'Paused'}</Text>
        ) : (
          board.map((balls, i) => (
            <Tube
              key={`${count}-${i}`}
              balls={balls}
              selected={selected === i}
              hinted={false}
              hiddenBelow={0}
              onPress={() => press(i)}
            />
          ))
        )}
      </View>
      <View style={styles.row}>
        {!over && button(paused ? 'Resume' : 'Pause', () => setPaused(!paused))}
        {!over && !paused && button('Skip −10s', () => {
          setTime(t => t - 10);
          load(count);
        })}
        {over && button('Play again', restart)}
        {button('Exit', onExit)}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.bg, alignItems: 'center', padding: 16},
  title: {color: colors.text, fontSize: 32, fontWeight: '900'},
  info: {color: colors.muted, fontSize: 16},
  board: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    alignContent: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  row: {flexDirection: 'row', gap: 8},
  button: {
    backgroundColor: colors.accent,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 24,
  },
  buttonText: {color: colors.bg, fontWeight: '800', fontSize: 16},
});