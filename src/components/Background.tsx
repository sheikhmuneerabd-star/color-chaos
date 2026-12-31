import React, {useEffect, useRef} from 'react';
import {Animated, Easing, Image, StyleSheet, View} from 'react-native';

const bubbles = [
  {left: '8%', top: '18%', size: 26, ball: require('../assets/balls/b0.png')},
  {left: '82%', top: '12%', size: 40, ball: require('../assets/balls/b1.png')},
  {left: '74%', top: '68%', size: 22, ball: require('../assets/balls/b2.png')},
  {left: '12%', top: '80%', size: 34, ball: require('../assets/balls/b3.png')},
] as const;

export default function Background() {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const step = (toValue: number) =>
      Animated.timing(t, {toValue, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true});
    const loop = Animated.loop(Animated.sequence([step(1), step(0)]));
    loop.start();
    return () => loop.stop();
  }, [t]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image source={require('../assets/bg.png')} resizeMode="cover" style={styles.fill} />
      {bubbles.map((b, i) => (
        <Animated.Image
          key={i}
          source={b.ball}
          style={[
            styles.bubble,
            {
              left: b.left,
              top: b.top,
              width: b.size,
              height: b.size,
              transform: [{translateY: t.interpolate({inputRange: [0, 1], outputRange: i % 2 ? [-18, 18] : [18, -18]})}],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {width: '100%', height: '100%'},
  bubble: {position: 'absolute', opacity: 0.35},
});