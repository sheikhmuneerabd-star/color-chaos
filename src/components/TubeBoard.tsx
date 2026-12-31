import React, {useLayoutEffect, useRef, useState} from 'react';
import {Animated, Easing, StyleSheet, View} from 'react-native';
import {ballImage} from './Ball';
import Tube from './Tube';

type Props = {
  board: number[][];
  order: number[];
  selected: number | null;
  hinted: number | null;
  hiddenBelow: (tube: number) => number;
  onPress: (tube: number) => void;
};

type Point = {x: number; y: number};
type Flyer = {color: number; t: Animated.Value; style: object};

// teen hisse: glass se bahar, hawa mein qaus, phir andar girna aur uchhalna
function path(start: Point, mouthA: Point, mouthB: Point, end: Point) {
  const steps = 40;
  const input: number[] = [];
  const x: number[] = [];
  const y: number[] = [];
  const sx: number[] = [];
  const sy: number[] = [];
  const peak = Math.min(mouthA.y, mouthB.y) - 45;
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    let px: number;
    let py: number;
    let squash = 0;
    if (p < 0.22) {
      const q = 1 - (1 - p / 0.22) ** 2;
      px = start.x;
      py = start.y + (mouthA.y - start.y) * q;
      squash = -0.12 * Math.sin(Math.PI * (p / 0.22));
    } else if (p < 0.62) {
      const q = (p - 0.22) / 0.4;
      const e = q * q * (3 - 2 * q);
      px = mouthA.x + (mouthB.x - mouthA.x) * e;
      py = (1 - q) ** 2 * mouthA.y + 2 * q * (1 - q) * peak + q * q * mouthB.y;
    } else if (p < 0.86) {
      const q = (p - 0.62) / 0.24;
      px = end.x;
      py = mouthB.y + (end.y - mouthB.y) * q * q;
      squash = -0.14 * q;
    } else {
      const q = (p - 0.86) / 0.14;
      px = end.x;
      py = end.y - 9 * Math.sin(Math.PI * q);
      squash = 0.2 * Math.max(0, 1 - q * 2.5);
    }
    input.push(p);
    x.push(px);
    y.push(py);
    sx.push(1 + squash);
    sy.push(1 - squash);
  }
  return {input, x, y, sx, sy};
}
type Flight = {to: number; flyers: Flyer[]};

export default function TubeBoard(props: Props) {
  const {board, order, selected, hinted, hiddenBelow, onPress} = props;
  const spots = useRef<{x: number; y: number}[]>([]);
  const last = useRef({board, order: order.join()});
  const [flight, setFlight] = useState<Flight | null>(null);

  // purane aur naye board ka farq dekh kar balls urao
  useLayoutEffect(() => {
    const before = last.current;
    const sameOrder = before.order === order.join();
    last.current = {board, order: order.join()};
    setFlight(null);
    const changed = board
      .map((_, i) => i)
      .filter(i => board[i].length !== before.board[i]?.length);
    if (!sameOrder || changed.length !== 2) {
      return;
    }
    const from = changed.find(i => board[i].length < before.board[i].length);
    const to = changed.find(i => board[i].length > before.board[i].length);
    if (from === undefined || to === undefined) {
      return;
    }
    const count = board[to].length - before.board[to].length;
    const a = spots.current[from];
    const b = spots.current[to];
    if (!a || !b || before.board[from].length - board[from].length !== count) {
      return;
    }

    const slot = (s: {x: number; y: number}, row: number) => ({x: s.x + 7, y: s.y + 167 - row * 52});
    const flyers: Flyer[] = [];
    const animations = Array.from({length: count}, (_, k) => {
      const start = slot(a, before.board[from].length - 1 - k);
      // selected ball pehle se thori uthi hoti hai
      start.y -= k === 0 ? 20 : 0;
      const end = slot(b, board[to].length - count + k);
      const route = path(start, {x: a.x + 7, y: a.y - 40}, {x: b.x + 7, y: b.y - 40}, end);
      const t = new Animated.Value(0);
      const along = (values: number[]) => t.interpolate({inputRange: route.input, outputRange: values});
      flyers.push({
        color: board[to][board[to].length - count + k],
        t,
        style: {
          transform: [
            {translateX: along(route.x)},
            {translateY: along(route.y)},
            {scaleX: along(route.sx)},
            {scaleY: along(route.sy)},
          ],
        },
      });
      return Animated.sequence([
        Animated.delay(k * 85),
        Animated.timing(t, {toValue: 1, duration: 560, easing: Easing.linear, useNativeDriver: true}),
      ]);
    });
    setFlight({to, flyers});
    const all = Animated.parallel(animations);
    all.start(({finished}) => finished && setFlight(null));
    return () => all.stop();
    // order sirf board badalne par check hota hai
  }, [board]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={styles.board}>
      {order.map(i => (
        <View
          key={i}
          onLayout={e => {
            spots.current[i] = e.nativeEvent.layout;
          }}>
          <Tube
            balls={board[i]}
            selected={selected === i}
            hinted={hinted === i}
            hiddenBelow={hiddenBelow(i)}
            hideTop={flight?.to === i ? flight.flyers.length : 0}
            onPress={() => onPress(i)}
          />
        </View>
      ))}
      {flight?.flyers.map((f, k) => (
        <Animated.Image
          key={k}
          source={ballImage(f.color)}
          style={[styles.flyer, f.style]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    flex: 1,
    alignSelf: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    alignContent: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  flyer: {position: 'absolute', left: 0, top: 0, width: 48, height: 48},
});