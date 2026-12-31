import React, {useEffect, useState} from 'react';
import {Alert, BackHandler, LayoutAnimation, Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {buzz, play} from '../audio/sounds';
import Confetti from '../components/Confetti';
import Background from '../components/Background';
import GameButton from '../components/GameButton';
import TubeBoard from '../components/TubeBoard';
import {colors} from '../constants/theme';
import {bomb} from '../game/engine/bomb';
import {Board, flip, isSolved, move} from '../game/engine/rules';
import {shuffle} from '../game/engine/shuffle';
import {getHint} from '../game/engine/solver';
import {levels, par} from '../game/levels/levels';
import {getStars} from '../game/systems/scoring';

export type Mode = 'classic' | 'daily' | 'challenge';

type Props = {
  startLevel: number;
  mode: Mode;
  onWin: (level: number, stars: number) => number;
  onExit: () => void;
};

const hasMove = (b: Board) => b.some((_, f) => b.some((__, t) => move(b, f, t)));

export default function GameScreen({startLevel, mode, onWin, onExit}: Props) {
  const [level, setLevel] = useState(startLevel);
  const [history, setHistory] = useState([levels[startLevel]]);
  const [selected, setSelected] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [reward, setReward] = useState(0);
  const [paused, setPaused] = useState(false);
  const [shuffled, setShuffled] = useState(false);
  const [bombed, setBombed] = useState(false);
  const board = history[history.length - 1];
  const won = isSolved(board);
  const moves = history.length - 1;
  const challenge = mode === 'challenge';
  const mystery = mode === 'classic' && level >= 40 && level < 50;
  const gravity = level >= 70 && level < 80;
  const moving = level >= 80;
  const limit = par[level] + 2;
  const failed = challenge && !won && moves >= limit;
  const stuck = !won && !hasMove(board) && !(gravity && hasMove(flip(board)));
  // moving levels: har 3 moves ke baad tubes aik jagah khisakti hain
  const shift = moving ? Math.floor(moves / 3) % board.length : 0;
  const order = board.map((_, i) => (i + shift) % board.length);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setPaused(p => !p);
      return true;
    });
    return () => sub.remove();
  }, []);

  const clear = () => {
    setSelected(null);
    setTarget(null);
  };

  const load = (n: number) => {
    setLevel(n);
    setHistory([levels[n]]);
    setShuffled(false);
    setBombed(false);
    setPaused(false);
    clear();
  };

  const commit = (next: Board, usedBomb = bombed) => {
    const solved = isSolved(next);
    buzz(solved ? [0, 60, 60, 120] : 20);
    play(solved ? 'win' : 'move');
    if (moving) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    setHistory([...history, next]);
    clear();
    if (solved) {
      const earned = usedBomb ? 1 : getStars(level, history.length);
      setReward(onWin(level, earned));
    }
  };

  const undo = () => {
    if (history.length > 1) {
      setHistory(history.slice(0, -1));
    }
    clear();
  };

  const hint = () => {
    const step = getHint(board, gravity);
    if (!step) {
      Alert.alert('Koi raasta nahi', 'Undo, Shuffle ya Restart karein.');
    } else if (step[0] === -1) {
      Alert.alert('Hint', 'Flip button dabayen.');
    } else {
      setSelected(step[0]);
      setTarget(step[1]);
    }
  };

  const mix = () => {
    const next = shuffle(board);
    if (next) {
      setShuffled(true);
      commit(next);
    } else {
      Alert.alert('Shuffle nahi ho saka', 'Restart karein.');
    }
  };

  const blast = () => {
    const color = selected === null ? undefined : board[selected].slice(-1)[0];
    if (color === undefined || color < 0) {
      Alert.alert('Bomb', 'Pehle kisi ball wali tube ko select karein.');
      return;
    }
    setBombed(true);
    commit(bomb(board, color % 10), true);
  };

  const press = (i: number) => {
    setTarget(null);
    if (won || failed) {
      return;
    }
    if (selected === null) {
      if (board[i].length) {
        setSelected(i);
      }
      return;
    }
    const next = move(board, selected, i);
    if (next) {
      commit(next);
    } else {
      if (i !== selected) {
        buzz(80);
        play('invalid');
      }
      setSelected(i !== selected && board[i].length ? i : null);
    }
  };

  const button = (label: string, onPress: () => void) => (
    <GameButton label={label} onPress={onPress} tone={label === 'Pause' ? 'purple' : 'blue'} />
  );

  const title = {
    classic: `Level ${level + 1}`,
    daily: 'Daily Puzzle',
    challenge: `Challenge ${level - 2}`,
  }[mode];

  return (
    <SafeAreaView style={styles.screen}>
      <Background />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.info}>
        {challenge ? `Moves left: ${limit - moves}` : `Moves: ${moves}`}
      </Text>
      <TubeBoard
        key={level}
        board={board}
        order={order}
        selected={selected}
        hinted={target}
        hiddenBelow={i =>
          mystery && !won ? Math.min(...history.map(x => x[i].length)) - 1 : 0
        }
        onPress={press}
      />
      {won && (
        <>
          <Text style={styles.title}>Level complete!</Text>
          <Text style={styles.info}>+{reward} coins</Text>
        </>
      )}
      {failed && <Text style={styles.title}>Moves khatam, dobara koshish!</Text>}
      {stuck && !failed && <Text style={styles.info}>Koi move nahi bachi.</Text>}
      <View style={styles.row}>
        {!won && !failed && gravity && button('⇅ Flip', () => commit(flip(board)))}
        {!won && !challenge && button('Undo', undo)}
        {!won && !challenge && button('Hint', hint)}
        {!won && !challenge && !shuffled && button('Shuffle', mix)}
        {!won && !challenge && !bombed && button('💣 Bomb', blast)}
        {won && mode !== 'daily' && level + 1 < levels.length &&
          button('Next level', () => load(level + 1))}
        {button('Pause', () => setPaused(true))}
      </View>
      {won && <Confetti />}
      {paused && (
        <View style={styles.overlay}>
          <Text style={styles.title}>Paused</Text>
          {button('Resume', () => setPaused(false))}
          {button('Restart', () => load(level))}
          {button('Exit', onExit)}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.bg, alignItems: 'center', padding: 16},
  title: {color: colors.text, fontSize: 28, fontWeight: '900', textAlign: 'center'},
  info: {color: colors.muted, fontSize: 16},
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(27,20,70,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
});