import type { CalcEngine, Change } from './engine.ts';
import type { Worksheet } from '../worksheet.ts';
import { forEachDependent } from './deps-dependent-query.ts';

export function collectDirty(engine: CalcEngine, all: boolean, changes: Change[] = [], onlySheet?: Worksheet): Set<string> {
    const dirty = new Set<string>();
    const token = ++engine.dirtyToken;
    if (all) {
      for (const cell of engine.formulas.values()) {
        if (onlySheet && cell.sheet !== onlySheet) continue;
        cell.dirtyAt = token;
        dirty.add(cell.key);
      }
      return dirty;
    }
    const queue: string[] = [];
    const add = (key: string) => {
      if (dirty.has(key)) return;
      const cell = engine.formulas.get(key);
      if (!cell) return;
      dirty.add(key);
      cell.dirtyAt = token;
      queue.push(key);
    };
    for (const change of changes) {
      const key = change.key ?? engine.key(change.sheet, change.row, change.col);
      add(key);
      // Dependents are collected from the queue walk below (each key walked
      // exactly once: formula cells by their `walkedAt` stamp). The previous
      // code walked every seed here AND again from the queue, doubling the
      // reverse-edge work for batch writes.
      queue.push(key);
    }
    if (!engine.minimal) {
      for (const key of engine.volatileCells) add(key);
      for (const key of engine.cycleCells) add(key);
    }
    while (queue.length) {
      const key = queue.pop()!;
      const cell = engine.formulas.get(key);
      if (cell) {
        if (cell.walkedAt === token) continue;
        cell.walkedAt = token;
      }
      forEachDependent(engine, key, add);
    }
    return dirty;
}
