import React from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import Ball from './Ball';

type Props = {
  balls: number[];
  selected: boolean;
  hinted: boolean;
  hiddenBelow: number;
  hideTop?: number;
  onPress: () => void;
};

export default function Tube(props: Props) {
  const {balls, selected, hinted, hiddenBelow, hideTop = 0, onPress} = props;

  return (
    <Pressable onPress={onPress} style={styles.tube}>
      {balls.map((c, i) =>
        c === -1 ? (
          <Text key="lock" style={styles.lock}>
            🔒
          </Text>
        ) : (
          <View key={`${i}-${c}`} style={i >= balls.length - hideTop && styles.gone}>
            <Ball color={c} hidden={i < hiddenBelow} lifted={selected && i === balls.length - 1} />
          </View>
        ),
      )}
      {/* glass balls ke upar, taake sheeshe jaisa lage */}
      <Image source={require('../assets/glass.png')} style={styles.glass} />
      {(selected || hinted) && (
        <Image
          source={require('../assets/glow.png')}
          style={[styles.glass, {tintColor: selected ? '#FFC93C' : '#5BE37D'}]}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tube: {width: 62, height: 224, flexDirection: 'column-reverse', alignItems: 'center', paddingBottom: 9, gap: 4},
  glass: {position: 'absolute', left: 0, top: 0, width: 62, height: 224},
  gone: {opacity: 0},
  lock: {fontSize: 30},
});