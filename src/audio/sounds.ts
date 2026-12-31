import AsyncStorage from '@react-native-async-storage/async-storage';
import {Vibration} from 'react-native';
import Sound from 'react-native-sound';

Sound.setCategory('Ambient');

const load = (name: string) => new Sound(`${name}.wav`, Sound.MAIN_BUNDLE, () => {});
const sounds = {move: load('move'), invalid: load('invalid'), win: load('win')};

export type Setting = 'sound' | 'vibration';
export const settings = {sound: true, vibration: true};

export async function loadSettings() {
  for (const key of ['sound', 'vibration'] as const) {
    try {
      settings[key] = (await AsyncStorage.getItem(key)) !== 'off';
    } catch {}
  }
}

export function setSetting(key: Setting, on: boolean) {
  settings[key] = on;
  AsyncStorage.setItem(key, on ? 'on' : 'off').catch(() => {});
}

export function play(name: keyof typeof sounds) {
  if (settings.sound) {
    sounds[name].stop(() => sounds[name].play());
  }
}

export function buzz(pattern: number | number[]) {
  if (settings.vibration) {
    Vibration.vibrate(pattern);
  }
}