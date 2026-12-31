export type Board = number[][];
export const CAPACITY = 4;
export const LOCKED = -1;
export const FROZEN = 10; // frozen ball = color + 10

export const isComplete = (t: number[]) =>
  t.length === CAPACITY &&
  t[0] >= 0 &&
  t[0] < FROZEN &&
  t.every(c => c === t[0]);

export function move(board: Board, from: number, to: number): Board | null {
  const a = board[from];
  const b = board[to];
  if (from === to || !a.length || b.length >= CAPACITY) {
    return null;
  }
  const color = a[a.length - 1];
  if (color < 0 || color >= FROZEN) {
    return null;
  }
  if (b.length && b[b.length - 1] % FROZEN !== color) {
    return null;
  }

  let group = 1;
  while (group < a.length && a[a.length - 1 - group] === color) {
    group++;
  }
  const n = Math.min(group, CAPACITY - b.length);

  const next = board.map((tube, i) => {
    if (i === from) {
      return tube.slice(0, -n);
    }
    if (i === to) {
      // upar wali frozen ball pighal jati hai
      const thawed = tube.map((c, k) =>
        k === tube.length - 1 ? c % FROZEN : c,
      );
      return [...thawed, ...a.slice(-n)];
    }
    return tube;
  });

  return next.some(isComplete)
    ? next.map(t => (t[0] === LOCKED ? [] : t))
    : next;
}

export const isSolved = (board: Board) =>
  board.every(t => !t.length || t[0] === LOCKED || isComplete(t));

export const flip = (board: Board): Board => board.map(t => [...t].reverse());