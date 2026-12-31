import {isSolved, move} from '../src/game/engine/rules';

test('same color group aik saath move hota hai', () => {
  expect(move([[0, 1, 1], []], 0, 1)).toEqual([[0], [1, 1]]);
});

test('sirf utni balls jati hain jitni jagah ho', () => {
  expect(move([[1, 1, 1], [0, 0, 1]], 0, 1)).toEqual([[1, 1], [0, 0, 1, 1]]);
});

test('ghalat moves reject hoti hain', () => {
  expect(move([[0], [1]], 0, 1)).toBeNull();
  expect(move([[0], [0, 0, 0, 0]], 0, 1)).toBeNull();
  expect(move([[], [1]], 0, 1)).toBeNull();
});

test('win check', () => {
  expect(isSolved([[0, 0, 0, 0], []])).toBe(true);
  expect(isSolved([[0, 0], [0, 0]])).toBe(false);
});