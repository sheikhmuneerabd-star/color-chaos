import {Board, CAPACITY, isComplete, LOCKED} from './rules';
import {getHint} from './solver';

const fixed = (t: number[]) => isComplete(t) || t[0] === LOCKED;

export function shuffle(board: Board): Board | null {
  const pool = board.filter(t => !fixed(t)).flat();

  for (let attempt = 0; attempt < 30; attempt++) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    let used = 0;
    const next = board.map(t => {
      if (fixed(t)) {
        return t;
      }
      const part = pool.slice(used, used + CAPACITY);
      used += part.length;
      return part;
    });
    if (getHint(next)) {
      return next;
    }
  }
  return null;
}