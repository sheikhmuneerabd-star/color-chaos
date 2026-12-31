import AsyncStorage from '@react-native-async-storage/async-storage';
import {parseStars} from '../game/systems/scoring';

const KEY = 'stars';

export const loadStars = () =>
  AsyncStorage.getItem(KEY).then(parseStars, () => []);

export const saveStars = (stars: number[]) =>
  AsyncStorage.setItem(KEY, JSON.stringify(stars)).catch(() => {});
import {Daily, parseDaily} from '../game/systems/daily';

export const loadDaily = () =>
  AsyncStorage.getItem('daily').then(parseDaily, () => parseDaily(null));

export const saveDaily = (daily: Daily) =>
  AsyncStorage.setItem('daily', JSON.stringify(daily)).catch(() => {});

export const loadChallenge = () =>
  AsyncStorage.getItem('challenge').then(parseStars, () => []);

export const saveChallenge = (cleared: number[]) =>
  AsyncStorage.setItem('challenge', JSON.stringify(cleared)).catch(() => {});