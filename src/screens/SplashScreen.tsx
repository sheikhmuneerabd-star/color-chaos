import React, {useEffect, useRef} from 'react';
import {Animated, Easing, StyleSheet, Text, View} from 'react-native';
import Background from '../components/Background';
import Logo from '../components/Logo';

export default function SplashScreen({onDone}: {onDone: () => void}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, {toValue: 1, duration: 2400, easing: Easing.inOut(Easing.quad), useNativeDriver: true});
    animation.start(({finished}) => finished && onDone());
    return () => animation.stop();
  }, [progress, onDone]);

  return (
    <View style={styles.screen}>
      <Background />
      <Logo />
      <View style={styles.track}>
        <Animated.View style={[styles.fill, {transform: [{scaleX: progress}]}]} />
      </View>
      <Text style={styles.text}>Loading…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  track: {width: 220, height: 14, borderRadius: 7, backgroundColor: 'rgba(255,255,255,0.15)', overflow: 'hidden', marginTop: 44},
  fill: {flex: 1, backgroundColor: '#FFC93C', transformOrigin: 'left'},
  text: {color: '#D8D0FF', marginTop: 10},
});