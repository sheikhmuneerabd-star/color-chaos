import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, Text, View} from 'react-native';

const balls = [
  require('../assets/balls/b0.png'),
  require('../assets/balls/b1.png'),
  require('../assets/balls/b2.png'),
  require('../assets/balls/b3.png'),
];
const tints = ['#FF5C8A', '#38C9F5', '#55DD7C', '#FFC93C'];

export default function Logo() {
  const drops = useRef(balls.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const animation = Animated.stagger(
      150,
      drops.map(v => Animated.spring(v, {toValue: 1, friction: 4, tension: 60, useNativeDriver: true})),
    );
    animation.start();
    return () => animation.stop();
  }, [drops]);

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {balls.map((source, i) => (
          <Animated.Image
            key={i}
            source={source}
            style={[styles.ball, {opacity: drops[i], transform: [{translateY: drops[i].interpolate({inputRange: [0, 1], outputRange: [-220, i % 2 ? 8 : -8]})}]}]}
          />
        ))}
      </View>
      {['COLOR', 'CHAOS'].map(word => (
        <Text key={word} style={styles.title}>
          {[...word].map((letter, i) => (
            <Text key={i} style={{color: tints[i % 4]}}>{letter}</Text>
          ))}
        </Text>
      ))}
      <Text style={styles.tagline}>Sort it. Solve it. Master the Chaos.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {alignItems: 'center'},
  row: {flexDirection: 'row', gap: 8, marginBottom: 14},
  ball: {width: 52, height: 52},
  title: {fontSize: 52, lineHeight: 58, fontWeight: '900', letterSpacing: 3, textShadowColor: 'rgba(0,0,0,0.45)', textShadowOffset: {width: 0, height: 5}, textShadowRadius: 1},
  tagline: {color: '#D8D0FF', fontSize: 14, marginTop: 4},
});