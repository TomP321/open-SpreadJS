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
      const sheet = sheetAt(context, options);
      if (!(sheet instanceof TableSheet)) return false;
      const view = sheet.getDataView();
      let name: string | undefined;
      if (typeof options.name === 'string') name = options.name;
      else if (typeof options.columnName === 'string')
        name = options.columnName;
      if (!view || typeof view.addColumn !== 'function' || !name) return false;
      view.addColumn(name);
      return true;
    },
  },
  ModifyColumn: {
    canUndo: true,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      if (!(sheet instanceof TableSheet)) return false;
      // The command accesses the existing private column-info array on the view.
      const view = sheet.getDataView() as unknown as {
        columnInfos?: { name: string; caption?: string }[];
      };
      const index = num(options.col) ?? num(options.index);
      const info = index === undefined ? undefined : view?.columnInfos?.[index];
      if (!info) return false;
      let changed = false;
      if (
        typeof options.name === 'string' &&
        options.name &&
        options.name !== info.name
      ) {
        info.name = options.name;
        changed = true;
      }
      if (
        typeof options.caption === 'string' &&
        options.caption !== info.caption
      ) {
        info.caption = options.caption;
        changed = true;
      }
      if (!changed) return false;
      return true;
    },
  },
  RemoveColumn: {
    canUndo: true,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      if (!(sheet instanceof TableSheet)) return false;
      const view = sheet.getDataView();
      let name: string | undefined;
      if (typeof options.name === 'string') name = options.name;
      else if (typeof options.columnName === 'string')
        name = options.columnName;
      if (!view || typeof view.removeColumn !== 'function' || !name)
        return false;
      view.removeColumn(name);
      return true;
    },
  },
};
