import type { Workbook } from './workbook.ts';
import { TableSheet } from './tablesheet/index.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const tableSheetCommands: Record<string, SweepCommand> = {
  // DefineColumn/ModifyColumn/RemoveColumn: the trial registers these when the
  // tablesheet add-on is loaded (probe `addon:define`: Command objects,
  // `canUndo: true`). Our core bundles TableSheet, so they operate on table
  // sheet tabs directly and report `false` for everything else.
  DefineColumn: {
    canUndo: true,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!(sheet instanceof TableSheet)) return false;
      const view = sheet.getDataView() as { addColumn?: (name: string) => void } | undefined;
      const name = typeof options.name === 'string' ? options.name : typeof options.columnName === 'string' ? options.columnName : undefined;
      if (!view || typeof view.addColumn !== 'function' || !name) return false;
      view.addColumn(name);
      return true;
    },
  },
  ModifyColumn: {
    canUndo: true,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!(sheet instanceof TableSheet)) return false;
      const view = sheet.getDataView() as unknown as { columnInfos?: { name: string; caption?: string }[] };
      const index = num(options.col) ?? num(options.index);
      const info = index === undefined ? undefined : view?.columnInfos?.[index];
      if (!info) return false;
      let changed = false;
      if (typeof options.name === 'string' && options.name && options.name !== info.name) { info.name = options.name; changed = true; }
      if (typeof options.caption === 'string' && options.caption !== info.caption) { info.caption = options.caption; changed = true; }
      if (!changed) return false;
      return true;
    },
  },
  RemoveColumn: {
    canUndo: true,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!(sheet instanceof TableSheet)) return false;
      const view = sheet.getDataView() as { removeColumn?: (name: string) => void } | undefined;
      const name = typeof options.name === 'string' ? options.name : typeof options.columnName === 'string' ? options.columnName : undefined;
      if (!view || typeof view.removeColumn !== 'function' || !name) return false;
      view.removeColumn(name);
      return true;
    },
  },
};
