import React, {useEffect, useState} from 'react';
import {Alert, BackHandler, Pressable, StyleSheet, Text} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Setting, setSetting, settings} from '../audio/sounds';
import {colors} from '../constants/theme';

type Props = {onBack: () => void; onReset: () => void};

export default function SettingsScreen({onBack, onReset}: Props) {
  const [values, setValues] = useState({...settings});

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);

  const toggle = (key: Setting) => {
    setSetting(key, !values[key]);
    setValues({...settings});
  };

  const row = (label: string, onPress: () => void) => (
    <Pressable style={styles.row} onPress={onPress}>
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Settings</Text>
      {row(`Sound: ${values.sound ? 'On' : 'Off'}`, () => toggle('sound'))}
      {row(`Vibration: ${values.vibration ? 'On' : 'Off'}`, () => toggle('vibration'))}
      {row('Privacy Policy', () =>
        Alert.alert(
          'Privacy Policy',
          'Color Chaos aap ka koi personal data jama ya share nahi karta. Progress aur settings app ke storage mein rehti hain.',
        ),
      )}
      {row('Terms', () =>
        Alert.alert(
          'Terms',
          'Yeh game zaati tafreeh ke liye hai aur "as is" di jati hai. Coins ki koi asli qeemat nahi.',
        ),
      )}
      {row('Reset progress', () =>
        Alert.alert('Reset progress?', 'Stars, coins aur streak mit jayenge.', [
          {text: 'Cancel', style: 'cancel'},
          {text: 'Reset', style: 'destructive', onPress: onReset},
        ]),
      )}
      {row('Back', onBack)}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.bg, alignItems: 'center', padding: 16, gap: 14},
  title: {color: colors.text, fontSize: 30, fontWeight: '900', marginBottom: 12},
  row: {
    alignSelf: 'stretch',
    backgroundColor: colors.panel,
    borderRadius: 16,
    padding: 16,
  },
  text: {color: colors.text, fontSize: 18, textAlign: 'center'},
});