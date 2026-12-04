import * as React from 'react';
import { GC } from '@mescius/spread-sheets';
import type { ColumnProp } from '../props.ts';
import { invoke, unsupported, type RecordValue, type Runtime } from './runtime.ts';

export function applyColumn(sheet: GC.Spread.Sheets.Worksheet, index: number, props: ColumnProp, previous: ColumnProp): void {
  for (const key of new Set([...Object.keys(previous), ...Object.keys(props)])) {
    const next = (props as RecordValue)[key];
    if (Object.is(next, (previous as RecordValue)[key])) continue;
    const columnDefaults: RecordValue = { width: sheet.defaults.colWidth, visible: true, resizable: true, style: null, headerStyle: null, headerText: null, formatter: 'General', cellType: null };
    const value = next ?? columnDefaults[key];
    if (key === 'width') sheet.setColumnWidth(index, value as number);
    else if (key === 'visible') sheet.setColumnVisible(index, value as boolean);
    else if (key === 'resizable') sheet.setColumnResizable(index, value as boolean);
    else if (key === 'style') sheet.setStyle(-1, index, value as GC.Spread.Sheets.Style);
    else if (key === 'headerStyle') sheet.setStyle(0, index, value as GC.Spread.Sheets.Style, GC.Spread.Sheets.SheetArea.colHeader);
    else if (key === 'headerText') sheet.setValue(0, index, value, GC.Spread.Sheets.SheetArea.colHeader);
    else if (key === 'formatter' || key === 'cellType') invoke(sheet.getRange(-1, index, -1, 1) as unknown as Runtime, key, value);
    else if (key === 'children') { if (React.Children.count(value as React.ReactNode)) unsupported('Column.children'); }
    else if (key !== 'dataField' && key !== 'autoFit') unsupported(`Column.${key}`);
  }
}
