import {par} from '../levels/levels';

export function getStars(level: number, moves: number) {
  if (moves <= par[level] + 2) {
    return 3;
  }
  return moves <= par[level] + 6 ? 2 : 1;
}

export function parseStars(raw: string | null): number[] {
  try {
    const data = JSON.parse(raw ?? '[]');
    return Array.isArray(data)
      ? data.map(n => ([1, 2, 3].includes(n) ? n : 0))
      : [];
  } catch {
    return [];
  }
}