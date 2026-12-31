import React, {useEffect, useRef, useState} from 'react';
import {Animated, BackHandler, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Background from '../components/Background';
import GameButton from '../components/GameButton';
import {levels} from '../game/levels/levels';

const worlds = [
  {name: 'Color Garden', icon: '🌸', tint: '#3FC56B', from: 0, to: 25},
  {name: 'Neon Lab', icon: '🧪', tint: '#B44CF0', from: 25, to: 50},
  {name: 'Frozen World', icon: '❄️', tint: '#2EA8E6', from: 50, to: 70},
  {name: 'Gravity Zone', icon: '🪐', tint: '#F08A24', from: 70, to: 80},
  {name: 'Chaos Dimension', icon: '🌀', tint: '#F0436B', from: 80, to: 90},
];

type Props = {stars: number[]; onSelect: (level: number) => void; onBack: () => void};

export default function LevelScreen({stars, onSelect, onBack}: Props) {
  const next = levels.findIndex((_, i) => !stars[i]);
  const current = next < 0 ? levels.length - 1 : next;
  const [world, setWorld] = useState(() => Math.max(0, worlds.findIndex(w => current >= w.from && current < w.to)));
  const enter = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const w = worlds[world];
  const ids = levels.map((_, i) => i).slice(w.from, w.to);
  const earned = ids.reduce((sum, i) => sum + (stars[i] || 0), 0);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);

  useEffect(() => {
    enter.setValue(0);
    Animated.spring(enter, {toValue: 1, friction: 6, useNativeDriver: true}).start();
  }, [world, enter]);

  useEffect(() => {
    const step = (toValue: number) => Animated.timing(pulse, {toValue, duration: 600, useNativeDriver: true});
    const loop = Animated.loop(Animated.sequence([step(1.14), step(1)]));
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View style={styles.fill}>
      <Background />
      <SafeAreaView style={styles.fill}>
        <View style={styles.tabs}>
          {worlds.map((item, i) => (
            <Pressable key={item.name} onPress={() => setWorld(i)} style={[styles.tab, i === world && {backgroundColor: item.tint, borderColor: '#FFFFFF'}]}>
              <Text style={styles.icon}>{item.icon}</Text>
            </Pressable>
          ))}
        </View>
        <View style={[styles.banner, {backgroundColor: w.tint}]}>
          <Text style={styles.name}>{w.name}</Text>
          <Text style={styles.count}>★ {earned} / {ids.length * 3}</Text>
          <View style={styles.track}>
            <View style={[styles.bar, {width: `${(earned / (ids.length * 3)) * 100}%`}]} />
          </View>
        </View>
        <ScrollView>
          <Animated.View style={[styles.grid, {opacity: enter, transform: [{scale: enter.interpolate({inputRange: [0, 1], outputRange: [0.85, 1]})}]}]}>
            {ids.map(i => {
              const locked = i > 0 && !stars[i - 1];
              const got = stars[i] || 0;
              return (
                <Animated.View key={i} style={i === current && {transform: [{scale: pulse}]}}>
                  <Pressable
                    disabled={locked}
                    onPress={() => onSelect(i)}
                    style={[styles.node, {backgroundColor: locked ? '#3A3366' : w.tint}, i === current && styles.current]}>
                    <Text style={styles.number}>{locked ? '🔒' : i + 1}</Text>
                  </Pressable>
                  <Text style={styles.stars}>{locked ? ' ' : '★'.repeat(got) + '☆'.repeat(3 - got)}</Text>
                </Animated.View>
              );
            })}
          </Animated.View>
        </ScrollView>
        <View style={styles.footer}>
          <GameButton label="⬅  Home" tone="purple" onPress={onBack} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {flex: 1},
  tabs: {flexDirection: 'row', justifyContent: 'center', gap: 10, padding: 12},
  tab: {width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderColor: 'transparent', backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'center', justifyContent: 'center'},
  icon: {fontSize: 24},
  banner: {marginHorizontal: 16, borderRadius: 20, padding: 14, alignItems: 'center', gap: 4},
  name: {color: '#FFFFFF', fontSize: 26, fontWeight: '900'},
  count: {color: '#FFFFFF', fontWeight: '700'},
  track: {alignSelf: 'stretch', height: 8, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.25)', overflow: 'hidden'},
  bar: {height: 8, backgroundColor: '#FFE27A'},
  grid: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14, padding: 16},
  node: {width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 6, borderColor: 'rgba(0,0,0,0.3)'},
  current: {borderWidth: 3, borderBottomWidth: 6, borderColor: '#FFFFFF'},
  number: {color: '#FFFFFF', fontSize: 22, fontWeight: '900'},
  stars: {color: '#FFC93C', textAlign: 'center', fontSize: 14},
  footer: {alignItems: 'center', padding: 10},
});