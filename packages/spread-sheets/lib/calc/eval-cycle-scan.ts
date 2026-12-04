import type { CalcEngine, FormulaCell } from './engine.ts';

export function scanCycles(engine: CalcEngine): Set<string> {
      const token = ++engine.cycleScanToken;
      const cycles = new Set<string>();
      // Tarjan, iterative: `active` is the DFS frame stack (the resume cursor
      // lives on the FormulaCell as `cycIt`), `stack` is the Tarjan component
      // stack - members stay there until their component is drained at the
      // root, which is what the `onStack` test and the drain loop rely on.
      // Draining components in root order also yields a topological order of
      // the graph (every component drains after the components it depends on),
      // collected here as `order` for `evaluateTopologicalRun`.
      const active: FormulaCell[] = [];
      const stack: FormulaCell[] = [];
      const order: FormulaCell[] = [];
      let counter = 0;
      for (const start of engine.formulas.values()) {
        if (start.cycScan === token) continue;
        start.cycScan = token;
        start.cycIndex = counter;
        start.cycLow = counter++;
        start.cycIt = 0;
        start.cycOnStack = true;
        start.upstream = engine.upstreamFormulas(start);
        active.push(start);
        stack.push(start);
        while (active.length) {
          const cell = active[active.length - 1]!;
          const cellUpstream = cell.upstream!;
          if (cell.cycIt! < cellUpstream.length) {
            const dep = cellUpstream[cell.cycIt!++]!;
            if (dep.cycScan !== token) {
              dep.cycScan = token;
              dep.cycIndex = counter;
              dep.cycLow = counter++;
              dep.cycIt = 0;
              dep.cycOnStack = true;
              dep.upstream = engine.upstreamFormulas(dep);
              active.push(dep);
              stack.push(dep);
            } else if (dep.cycOnStack && dep.cycIndex! < cell.cycLow!) {
              cell.cycLow = dep.cycIndex;
            }
            continue;
          }
          active.pop();
          const finished = cell.upstream!;
          if (finished.length === 1 && finished[0] === cell) {
            // Self-loop: Tarjan sees it as a single-node component, which the
            // membership test below would drop; keep it explicitly.
            cell.cycLow = cell.cycIndex;
          }
          if (cell.cycLow === cell.cycIndex) {
            let members = 0;
            let member: FormulaCell;
            do {
              member = stack.pop()!;
              member.cycOnStack = false;
              order.push(member);
              cycles.add(member.key);
              members++;
            } while (member !== cell);
            if (members === 1 && !finished.some((item) => item === cell))
              cycles.delete(cell.key);
          }
        }
      }
      engine.cachedCycles = cycles;
      engine.topoOrder = order;
      engine.topoVersion = engine.graphVersion;
      return cycles;
}
