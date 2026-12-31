import {Board, FROZEN, LOCKED} from './rules';

// aik rang ki saari balls hata do, locked tube bhi khul jati hai
export const bomb = (board: Board, color: number): Board =>
  board.map(t =>
    t[0] === LOCKED ? [] : t.filter(c => c % FROZEN !== color),
  );