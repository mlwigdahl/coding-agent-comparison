import { expect, test } from 'vitest';
import { assignRows } from './stacking';
import type { Task } from './types';

const task = (name: string, startQuarter: number, endQuarter: number): Task => ({
  name,
  team: 'T',
  startQuarter,
  endQuarter,
  progress: 0,
  color: 'blue',
});

/** Small deterministic generator (mulberry32), so failures are reproducible. */
function seededRandom(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('no tasks need no rows', () => expect(assignRows([]).rowCount).toBe(0));

test('adjacent tasks share a row; tasks sharing a quarter stack', () => {
  expect(assignRows([task('a', 0, 1), task('b', 2, 3)]).rowCount).toBe(1);
  expect(assignRows([task('a', 0, 2), task('b', 2, 3)]).rowCount).toBe(2);
});

test('ignores input order and does not mutate the input', () => {
  const tasks = [task('c', 3, 5), task('a', 0, 2), task('b', 0, 2), task('d', 2, 9)];
  const snapshot = structuredClone(tasks);
  expect(assignRows([...tasks].reverse())).toEqual(assignRows(tasks));
  expect(tasks).toEqual(snapshot);
});

test('random lanes never overlap and always use the fewest rows', () => {
  const random = seededRandom(42);
  for (let run = 0; run < 500; run++) {
    const tasks = Array.from({ length: run % 25 }, (_, i) => {
      const start = Math.floor(random() * 16);
      return task(`t${i}`, start, start + Math.floor(random() * (16 - start)));
    });
    const { rowByName, rowCount } = assignRows(tasks);

    const occupied = new Set<string>();
    const load = Array<number>(16).fill(0);
    let clashes = 0;
    for (const t of tasks) {
      for (let q = t.startQuarter; q <= t.endQuarter; q++) {
        const cell = `${rowByName.get(t.name)}:${q}`;
        if (occupied.has(cell)) clashes++;
        occupied.add(cell);
        load[q] = (load[q] ?? 0) + 1;
      }
    }
    expect(clashes).toBe(0);
    expect(rowCount).toBe(Math.max(...load));
  }
});
