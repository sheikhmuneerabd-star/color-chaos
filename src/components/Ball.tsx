import React, {useEffect, useRef} from 'react';
import {Animated, Image, StyleSheet, Text} from 'react-native';

const images = [
  require('../assets/balls/b0.png'),
  require('../assets/balls/b1.png'),
  require('../assets/balls/b2.png'),
  require('../assets/balls/b3.png'),
];
const mystery = require('../assets/balls/mystery.png');

type Props = {color: number; lifted: boolean; hidden: boolean};

export const ballImage = (color: number) => images[color % 10];

export default function Ball({color, lifted, hidden}: Props) {
  const y = useRef(new Animated.Value(-10)).current;
  const frozen = !hidden && color >= 10;

  useEffect(() => {
    const animation = Animated.spring(y, {
      toValue: lifted ? -20 : 0,
      friction: 5,
      tension: 140,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [lifted, y]);

  return (
    <Animated.View style={[styles.ball, {transform: [{translateY: y}]}]}>
      <Image source={hidden ? mystery : ballImage(color)} style={styles.ball} />
      {frozen && <Text style={styles.frozen}>❄</Text>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ball: {width: 48, height: 48},
  frozen: {
    ...StyleSheet.absoluteFill,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(200,235,255,0.45)',
    color: '#1B1446',
    fontSize: 24,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
});