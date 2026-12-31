import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, useWindowDimensions, View} from 'react-native';
import {colors} from '../constants/theme';

export default function Confetti() {
  const {width, height} = useWindowDimensions();
  const fall = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(fall, {
      toValue: 1,
      duration: 2200,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [fall]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({length: 40}, (_, i) => (
        <Animated.View
          key={i}
          style={[
            styles.piece,
            {
              left: (i * 97) % width,
              top: -20 - ((i * 53) % 300),
              backgroundColor: colors.balls[i % colors.balls.length],
              transform: [
                {
                  translateY: fall.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, height + 340],
                  }),
                },
                {rotate: `${i * 37}deg`},
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {position: 'absolute', width: 8, height: 14, borderRadius: 2},
});