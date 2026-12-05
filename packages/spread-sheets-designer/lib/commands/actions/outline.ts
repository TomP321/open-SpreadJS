import { outlinesOf } from '../../core-internals.ts';
import { activeSheet, selectionBounds } from '../base.ts';
import { unhandledAction } from './action-handler.ts';
import type { ExtraAction } from './action-handler.ts';

export const applyOutlineCommands: ExtraAction = (d, name, args, sheet) => {
  switch (name) {
    /* Trial (TASK 75 probe): Group... does not group on `execute` — its dialog collects
     * the level first; our quick dialog lands in the follow-up (documented). */
    case 'innerGroup':
      return;
    /* TASK 108: the Group.../Ungroup... dialog's OK — one outline level over the selection. */
    case 'applyGroup':
    case 'applyUngroup': {
      // Group dialogs supply a record inside the untyped command payload; retain its optional axis.
      const axis = String(
        (args.data as Record<string, unknown> | undefined)?.axis ??
          args.axis ??
          'rows',
      );
      const { row, col, rowCount, colCount } = selectionBounds(sheet);
      const outline =
        axis === 'columns' ? sheet.columnOutlines : sheet.rowOutlines;
      const start = axis === 'columns' ? col : row;
      const count = axis === 'columns' ? colCount : rowCount;
      if (count > 0) {
        if (name === 'applyGroup') outline.group(start, count);
        else outline.ungroupRange(start, count);
      }
      return;
    }
    case 'innerUngroup':
      /* Trial (TASK 75 r3, five-case probe): bare `execute` never ungroups — like
       * `innerGroup`, the work goes through its dialog; a bare call leaves the sheet alone. */
      return;
    case 'clearOutline':
      activeSheet(d).rowOutlines.ungroup();
      activeSheet(d).columnOutlines.ungroup();
      return;
    case 'showDetail':
    case 'hideDetail': {
      const { row, col, rowCount, colCount } = selectionBounds(sheet);
      // Preserve each outline paired with its row/column bounds as a tuple.
      for (const [outline, start, count] of [
        [sheet.rowOutlines, row, rowCount],
        [sheet.columnOutlines, col, colCount],
      ] as const) {
        const visited = new Set<number>();
        for (let i = start; i < start + count; i++) {
          // Trial (TASK 75 r3 probe): every entry inside a group reacts, level 0 included;
          // only entries outside any group (level -1) leave the sheet alone.
          if (outline.getLevel(i) < 0) continue;
          const group = outline.find(i, outline.getLevel(i));
          if (group && !visited.has(group.start)) {
            visited.add(group.start);
            outline.expandGroup(group, name === 'showDetail');
            // The trial's ribbon Show Detail also materialises the summary marker (r3).
            if (name === 'showDetail')
              outlinesOf(outline)._touchSummaryMarker?.(group.start);
          }
        }
      }
      return;
    }
    default:
      return unhandledAction;
  }
};
