import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {useCallback, useEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {loadSettings} from '../audio/sounds';
import Background from '../components/Background';
import GameButton from '../components/GameButton';
import Logo from '../components/Logo';
import ChaosScreen from './ChaosScreen';
import SettingsScreen from './SettingsScreen';

type Props = {
  coins: number;
  streak: number;
  dailyDone: boolean;
  onPlay: () => void;
  onDaily: () => void;
  onChallenge: () => void;
  onReset: () => void;
};

export default function HomeScreen(props: Props) {
  const [page, setPage] = useState<'home' | 'chaos' | 'settings'>('home');
  const back = useCallback(() => setPage('home'), []);

  useEffect(() => {
    loadSettings();
  }, []);

  if (page === 'chaos') {
    return <ChaosScreen onExit={back} />;
  }
  if (page === 'settings') {
    const reset = () => {
      AsyncStorage.removeItem('chaos').catch(() => {});
      props.onReset();
    };
    return <SettingsScreen onBack={back} onReset={reset} />;
  }

  return (
    <View style={styles.fill}>
      <Background />
      <SafeAreaView style={styles.screen}>
        <View style={styles.top}>
          <Text style={styles.chip}>🪙 {props.coins}</Text>
          <Text style={styles.chip}>🔥 {props.streak} din</Text>
        </View>
        <Logo />
        <View style={styles.menu}>
          <GameButton big tone="green" label="▶  PLAY" onPress={props.onPlay} />
          <GameButton big tone="blue" label={props.dailyDone ? '📅  Daily ✓' : '📅  Daily Puzzle'} onPress={props.onDaily} />
          <GameButton big tone="purple" label="🎯  Challenge" onPress={props.onChallenge} />
          <GameButton big tone="pink" label="⚡  Chaos" onPress={() => setPage('chaos')} />
        </View>
        <GameButton label="⚙️  Settings" onPress={() => setPage('settings')} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {flex: 1},
  screen: {flex: 1, alignItems: 'center', justifyContent: 'space-evenly'},
  top: {flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-between', paddingHorizontal: 18},
  chip: {color: '#FFFFFF', fontSize: 17, fontWeight: '800', backgroundColor: 'rgba(0,0,0,0.3)', paddingVertical: 7, paddingHorizontal: 16, borderRadius: 20, overflow: 'hidden'},
  menu: {gap: 12},
});