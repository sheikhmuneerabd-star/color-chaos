import {Board, flip, isSolved, move} from './rules';

const key = (b: Board) =>
  b
    .map(t => t.join(','))
    .sort()
    .join('|');

type Step = [number, number]; // [-1, -1] ka matlab Flip

export function getHint(start: Board, canFlip = false): Step | null {
  const queue: {board: Board; first?: Step}[] = [{board: start}];
  const seen = new Set([key(start)]);

  for (let head = 0; head < queue.length; head++) {
    const {board, first} = queue[head];
    const options: {next: Board; step: Step}[] = [];
    for (let from = 0; from < board.length; from++) {
      for (let to = 0; to < board.length; to++) {
        const next = move(board, from, to);
        if (next) {
          options.push({next, step: [from, to]});
        }
      }
    }
    if (canFlip) {
      options.push({next: flip(board), step: [-1, -1]});
    }

    for (const {next, step} of options) {
      if (seen.has(key(next))) {
        continue;
      }
      if (isSolved(next)) {
        return first ?? step;
      }
      seen.add(key(next));
      queue.push({board: next, first: first ?? step});
    }
  }
  return null;
}