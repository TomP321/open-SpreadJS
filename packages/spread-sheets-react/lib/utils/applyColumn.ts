import * as React from 'react';
import { GC } from '@mescius/spread-sheets';
import type { ColumnProp } from '../props.ts';
import { invoke, unsupported, type RecordValue } from './runtime.ts';

export function applyColumn(
  sheet: GC.Spread.Sheets.Worksheet,
  index: number,
  props: ColumnProp,
  previous: ColumnProp,
): void {
  for (const key of new Set([
    ...Object.keys(previous),
    ...Object.keys(props),
  ])) {
    // Enumerare le chiavi effettive a runtime rileva anche le prop di colonna non supportate.
    const nextValue = (props as RecordValue)[key];
    if (Object.is(nextValue, (previous as RecordValue)[key])) continue;
    const columnDefaults: RecordValue = {
      width: sheet.defaults.colWidth,
      visible: true,
      resizable: true,
      style: null,
      headerStyle: null,
      headerText: null,
      formatter: 'General',
      cellType: null,
    };
    const value = nextValue ?? columnDefaults[key];
    // L’accesso dinamico perde l’associazione tra chiave della prop e tipo del valore.
    // Ogni ramo si basa su ColumnProp e sui relativi default.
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
        // La firma di compatibilità richiede Style, anche se a runtime viene passato
        // il default null quando lo stile dichiarativo viene rimosso.
        sheet.setStyle(-1, index, value as GC.Spread.Sheets.Style);
        break;
      case 'headerStyle':
        // Lo stile dell’intestazione usa la stessa firma di compatibilità e il reset a null.
        sheet.setStyle(
          0,
          index,
          value as GC.Spread.Sheets.Style,
          GC.Spread.Sheets.SheetArea.colHeader,
        );
        break;
      case 'headerText':
        sheet.setValue(0, index, value, GC.Spread.Sheets.SheetArea.colHeader);
        break;
      case 'formatter':
      case 'cellType':
        invoke(sheet.getRange(-1, index, -1, 1), key, value);
        break;
      case 'children':
        if (React.Children.count(value as React.ReactNode))
          unsupported('Column.children');
        break;
      case 'dataField':
      case 'autoFit':
        break;
      default:
        unsupported(`Column.${key}`);
    }
  }
}
