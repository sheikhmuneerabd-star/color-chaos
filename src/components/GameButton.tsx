import React, {useRef} from 'react';
import {Animated, Pressable, StyleSheet, Text, View} from 'react-native';

const tones = {
  yellow: ['#FFC93C', '#C98A00'],
  pink: ['#FF5C8A', '#B81F52'],
  blue: ['#38C9F5', '#0E7FA8'],
  green: ['#55DD7C', '#1F9446'],
  purple: ['#8E72F0', '#5238B0'],
};

type Props = {label: string; onPress: () => void; tone?: keyof typeof tones; big?: boolean};

export default function GameButton({label, onPress, tone = 'yellow', big}: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (toValue: number) =>
    Animated.spring(scale, {toValue, friction: 4, tension: 200, useNativeDriver: true}).start();
  const [face, edge] = tones[tone];

  return (
    <Pressable onPress={onPress} onPressIn={() => to(0.92)} onPressOut={() => to(1)}>
      <Animated.View style={[styles.edge, {backgroundColor: edge, transform: [{scale}]}, big && styles.wide]}>
        <View style={[styles.face, {backgroundColor: face}, big && styles.tall]}>
          <Text style={[styles.label, big && styles.large]}>{label}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  edge: {borderRadius: 22, paddingBottom: 5},
  face: {borderRadius: 22, paddingVertical: 10, paddingHorizontal: 18, alignItems: 'center'},
  wide: {width: 250},
  tall: {paddingVertical: 13},
  label: {color: '#FFFFFF', fontSize: 16, fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 2},
  large: {fontSize: 21},
});