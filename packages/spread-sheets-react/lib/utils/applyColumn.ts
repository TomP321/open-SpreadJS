import * as React from 'react';
import { GC } from '@mescius/spread-sheets';
import type { ColumnProp } from '../props.ts';
import { invoke, unsupported, type RecordValue } from './runtime.ts';

export function applyColumn(sheet: GC.Spread.Sheets.Worksheet, index: number, props: ColumnProp, previous: ColumnProp): void {
  for (const key of new Set([...Object.keys(previous), ...Object.keys(props)])) {
    // Enumerating actual runtime keys also detects unsupported column props.
    const nextValue = (props as RecordValue)[key];
    if (Object.is(nextValue, (previous as RecordValue)[key])) continue;
    const columnDefaults: RecordValue = { width: sheet.defaults.colWidth, visible: true, resizable: true, style: null, headerStyle: null, headerText: null, formatter: 'General', cellType: null };
    const value = nextValue ?? columnDefaults[key];
    // The dynamic lookup above loses the association between a prop key and
    // its value type. Each dispatch case relies on ColumnProp and its defaults.
    switch (key) {
      case 'width':
        sheet.setColumnWidth(index, value as number);
        break;
      case 'visible':
        sheet.setColumnVisible(index, value as boolean);
        break;
      case 'resizable':
        sheet.setColumnResizable(index, value as boolean);
        break;
      case 'style':
        // The compatibility signature requires Style, although a null default
        // is passed through at runtime when the declarative style is removed.
        sheet.setStyle(-1, index, value as GC.Spread.Sheets.Style);
        break;
      case 'headerStyle':
        // Header style uses the same compatibility signature and null reset.
        sheet.setStyle(0, index, value as GC.Spread.Sheets.Style, GC.Spread.Sheets.SheetArea.colHeader);
        break;
      case 'headerText':
        sheet.setValue(0, index, value, GC.Spread.Sheets.SheetArea.colHeader);
        break;
      case 'formatter':
      case 'cellType':
        invoke(sheet.getRange(-1, index, -1, 1), key, value);
        break;
      case 'children':
        if (React.Children.count(value as React.ReactNode)) unsupported('Column.children');
        break;
      case 'dataField':
      case 'autoFit':
        break;
      default:
        unsupported(`Column.${key}`);
    }
  }
}
