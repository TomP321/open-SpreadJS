import type { Workbook } from '../workbook.ts';
import type { SortInfo } from './sheet-types.ts';
import { type SheetState } from './sheet-state.ts';

export function sort(this: SheetState, sorts?: SortInfo[]): SortInfo[] {
  if (sorts) {
    // Worksheet exposes only WorkbookHost; the attached Workbook resolves custom functions.
    const workbook = this.getParent() as Workbook | undefined;
    this.sorts = sorts.map((sort) => ({ ...sort }));
    this.view?.sort(
      sorts.map((sort) => {
        // The custom function registry returns unknown; a sort function exposes evaluate.
        const custom =
          typeof sort.compare === 'string'
            ? (workbook?.getCustomFunction(sort.compare) as
                { evaluate: (...args: unknown[]) => unknown } | undefined)
            : undefined;
        let compare: Exclude<SortInfo['compare'], string>;
        if (custom)
          compare = (left: unknown, right: unknown, ascending: boolean) =>
            Number(custom.evaluate(left, right, ascending));
        else if (typeof sort.compare === 'function') compare = sort.compare;
        return { ...sort, compare };
      }),
    );
    this.refreshView();
  }
  return this.sorts.map((sort) => ({ ...sort }));
}
