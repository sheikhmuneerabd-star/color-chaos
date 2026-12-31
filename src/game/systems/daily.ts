export type Daily = {last: number; streak: number; bonus: number};

export const today = (now = new Date()) =>
  Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;

export const dailyLevel = (day: number) => 15 + ((day * 7) % 35);

export function claim(daily: Daily, day: number) {
  if (day <= daily.last) {
    return {daily, reward: 0};
  }
  const streak = daily.last === day - 1 ? daily.streak + 1 : 1;
  const reward = 50 + Math.min(streak, 7) * 10;
  return {daily: {last: day, streak, bonus: daily.bonus + reward}, reward};
}

export function parseDaily(raw: string | null): Daily {
  try {
    const d = JSON.parse(raw ?? '');
    if ([d.last, d.streak, d.bonus].every(Number.isFinite)) {
      return d;
    }
  } catch {}
  return {last: 0, streak: 0, bonus: 0};
}