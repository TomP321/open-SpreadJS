import type { CalcEngine, FormulaCell } from './engine.ts';

export function evaluateFormula(
  engine: CalcEngine,
  key: string,
  done: Set<string>,
  deferred: Set<string>,
): void {
  if (done.has(key)) return;
  const target = engine.formulas.get(key);
  if (!target) return;
  if (!engine.cycleCells.has(key) && !deferred.has(key)) {
    const upstream = engine.upstreamFormulas(target);
    if (upstream.length === 0) {
      engine.computeFormula(target);
      done.add(key);
      return;
    }
    // Dirty keys arrive in registration order, so the usual case for a long
    // dependency chain is that every upstream formula is already computed.
    // Computing directly saves a frame stack plus a `visiting` set per cell.
    let ready = true;
    for (const dependency of upstream)
      if (
        dependency.key === key ||
        engine.cycleCells.has(dependency.key) ||
        deferred.has(dependency.key) ||
        !done.has(dependency.key)
      ) {
        ready = false;
        break;
      }
    if (ready) {
      engine.computeFormula(target);
      done.add(key);
      return;
    }
  }
  interface Frame {
    cell: FormulaCell;
    deps: FormulaCell[];
    index: number;
    defer: boolean;
  }
  const stack: Frame[] = [];
  const visiting = new Set<string>();
  const push = (cell: FormulaCell) => {
    stack.push({
      cell,
      deps: engine.upstreamFormulas(cell),
      index: 0,
      defer: deferred.has(cell.key),
    });
    visiting.add(cell.key);
  };
  push(target);
  while (stack.length) {
    const frame = stack[stack.length - 1]!;
    if (frame.defer) {
      stack.pop();
      visiting.delete(frame.cell.key);
      deferred.add(frame.cell.key);
      continue;
    }
    let descended = false;
    while (frame.index < frame.deps.length) {
      const dependency = frame.deps[frame.index++]!;
      if (
        dependency.key === frame.cell.key ||
        engine.cycleCells.has(dependency.key) ||
        deferred.has(dependency.key)
      ) {
        frame.defer = true;
        break;
      }
      if (done.has(dependency.key)) continue;
      if (visiting.has(dependency.key)) {
        frame.defer = true;
        break;
      }
      push(dependency);
      descended = true;
      break;
    }
    if (descended || frame.defer) continue;
    engine.computeFormula(frame.cell);
    done.add(frame.cell.key);
    visiting.delete(frame.cell.key);
    stack.pop();
  }
}
