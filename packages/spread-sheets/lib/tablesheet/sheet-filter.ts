import { Worksheet } from '../worksheet.ts';
import type { FilterInfo } from './sheet-types.ts';
import { matchesPlainCondition } from './filter-condition.ts';
import { type SheetState } from './sheet-state.ts';

export function filter(this: SheetState, filters?: FilterInfo[]): FilterInfo[] {
  if (filters) {
    this.filters = filters.map((filter) => ({
      ...filter,
      ...(filter.values
        ? {
            values: filter.values.map((item) => ({
              ...item,
              type: item.type ?? 'value',
            })),
          }
        : {}),
      ...(filter.paths
        ? {
            paths: filter.paths.map((item) => ({
              ...item,
              type: item.type ?? 'value',
            })),
          }
        : {}),
    }));
    this.view?.setSheetFilters(
      this.filters.map((filter) => {
        let previousLeaves: unknown[][] | undefined;
        let validPaths: unknown[][] = [];
        const matchesPath = (path: unknown[], leaves: unknown[][]): boolean => {
          if (leaves !== previousLeaves) {
            previousLeaves = leaves;
            validPaths = (filter.paths ?? [])
              .map((item) => item.path)
              .filter(
                (candidate) =>
                  candidate.length === 0 ||
                  leaves.some(
                    (leaf) =>
                      leaf.length === candidate.length &&
                      leaf.every((part, index) =>
                        Object.is(part, candidate[index]),
                      ),
                  ),
              );
          }
          return validPaths.some(
            (candidate) =>
              candidate.length === 0 ||
              (candidate.length >= path.length &&
                path.every((part, index) => Object.is(part, candidate[index]))),
          );
        };
        return {
          field: filter.field,
          hierarchy: !!filter.paths,
          matches: (
            value: unknown,
            path: unknown[],
            leafPaths: unknown[][],
          ) => {
            if (filter.paths) return matchesPath(path, leafPaths);
            if (filter.condition) {
              // Conditions may be compiled instances or plain descriptors at this API boundary.
              if (
                typeof (filter.condition as { evaluate?: unknown }).evaluate ===
                'function'
              ) {
                // The method check above selects the compiled-condition evaluation contract.
                return (
                  filter.condition as {
                    evaluate: (
                      sheet: Worksheet,
                      row: number,
                      col: number,
                      value: unknown,
                    ) => boolean;
                  }
                ).evaluate(this, 0, 0, value);
              }
              // Without an evaluator the filter is interpreted as an open condition descriptor.
              return matchesPlainCondition(
                value,
                filter.condition as Record<string, unknown>,
              );
            }
            return !!filter.values?.some((item) => {
              if (item.type === 'blank') return value == null || value === '';
              if (item.type === 'date' && value instanceof Date)
                return (
                  value.getTime() === new Date(String(item.value)).getTime()
                );
              return Object.is(item.value, value);
            });
          },
        };
      }),
    );
    this.refreshView();
  }
  return this.filters;
}
