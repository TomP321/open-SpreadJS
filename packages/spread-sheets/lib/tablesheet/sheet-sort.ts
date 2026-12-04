import type { Workbook } from '../workbook.ts';
import type { SortInfo } from './sheet-types.ts';
import { type SheetState } from './sheet-state.ts';

export function sort(this: SheetState, sorts?: SortInfo[]): SortInfo[] {
  if (sorts) {
    const workbook = this.getParent() as Workbook | undefined;
    this.sorts = sorts.map(sort => ({ ...sort }));
    this.view?.sort(sorts.map(sort => {
      const custom = typeof sort.compare === 'string'
        ? workbook?.getCustomFunction(sort.compare) as { evaluate: (...args: unknown[]) => unknown } | undefined
        : undefined;
      const compare = custom ? (a: unknown, b: unknown, ascending: boolean) => Number(custom.evaluate(a, b, ascending))
        : typeof sort.compare === 'function' ? sort.compare : undefined;
      return { ...sort, compare };
    }));
    this.refreshView();
  }
  return this.sorts.map(sort => ({ ...sort }));
}
