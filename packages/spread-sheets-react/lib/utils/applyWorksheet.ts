import type { GC } from '@mescius/spread-sheets';
import type { WorksheetProp, ColumnProp } from '../props.ts';
import { Column } from '../components/Column.tsx';
import { markerChildren } from './markerChildren.ts';
import { applyColumn } from './applyColumn.ts';
import { invoke, unsupported, type RecordValue } from './runtime.ts';

export function applyWorksheet(
  sheet: GC.Spread.Sheets.Worksheet,
  props: WorksheetProp,
  previous: WorksheetProp,
  sheetDefaults: WeakMap<GC.Spread.Sheets.Worksheet, RecordValue>,
): void {
  const methods: Record<string, string> = {
    name: 'name',
    rowCount: 'setRowCount',
    colCount: 'setColumnCount',
    zoom: 'zoom',
    selectionPolicy: 'selectionPolicy',
    selectionUnit: 'selectionUnit',
    frozenColumnCount: 'frozenColumnCount',
    frozenRowCount: 'frozenRowCount',
    frozenTrailingColumnCount: 'frozenTrailingColumnCount',
    frozenTrailingRowCount: 'frozenTrailingRowCount',
    showRowOutline: 'showRowOutline',
    showColumnOutline: 'showColumnOutline',
    defaultStyle: 'setDefaultStyle',
    currentTheme: 'currentTheme',
  };
  const aliases: Record<string, string> = {
    columnHeaderVisible: 'colHeaderVisible',
    columnHeaderAutoText: 'colHeaderAutoText',
    columnHeaderAutoTextIndex: 'colHeaderAutoTextIndex',
  };
  let defaults = sheetDefaults.get(sheet);
  if (!defaults) {
    defaults = {
      ...sheet.options,
      rowCount: sheet.getRowCount(),
      colCount: sheet.getColumnCount(),
      zoom: 1,
      frozenColumnCount: 0,
      frozenRowCount: 0,
      frozenTrailingColumnCount: 0,
      frozenTrailingRowCount: 0,
      selectionPolicy: 2,
      selectionUnit: 0,
      showRowOutline: true,
      showColumnOutline: true,
      autoGenerateColumns: true,
      defaultStyle: sheet.getDefaultStyle(),
    };
    sheetDefaults.set(sheet, defaults);
  }
  sheet.suspendPaint();
  try {
    for (const key of new Set([
      ...Object.keys(previous),
      ...Object.keys(props),
    ])) {
      if (key === 'children' || key === 'dataSource') continue;
      // Le chiavi a runtime includono prop non supportate, non solo keyof WorksheetProp.
      const nextValue = (props as RecordValue)[key],
        previousValue = (previous as RecordValue)[key];
      if (Object.is(nextValue, previousValue)) continue;
      const value = nextValue ?? defaults[aliases[key] ?? key];
      if (key === 'autoGenerateColumns') {
        // WorksheetProp e il default corrispondente sono booleani; l’accesso
        // tramite chiave stringa non può esprimere questa correlazione.
        sheet.autoGenerateColumns = value as boolean;
        continue;
      }
      if (methods[key]) invoke(sheet, methods[key], value);
      else if (
        (aliases[key] ?? key) in sheet.options ||
        key === 'selectionBackColor' ||
        key === 'selectionBorderColor' ||
        key === 'sheetTabColor'
      ) {
        // I nomi delle opzioni a runtime (inclusi gli alias) non hanno una firma
        // di indicizzazione stringa scrivibile nell’interfaccia tipizzata.
        (sheet.options as unknown as RecordValue)[aliases[key] ?? key] = value;
      } else unsupported(`Worksheet.${key}`);
    }
    const columns = markerChildren<ColumnProp>(
      props.children,
      Column,
      'Worksheet.children',
    );
    const oldColumns = markerChildren<ColumnProp>(
      previous.children,
      Column,
      'Worksheet.children',
    );
    columns.forEach((column, index) =>
      applyColumn(sheet, index, column.props, oldColumns[index]?.props ?? {}),
    );
    if (
      columns.some((column) => column.props.dataField !== undefined) &&
      columns.some(
        (column, index) =>
          column.props.dataField !== oldColumns[index]?.props.dataField,
      )
    ) {
      invoke(
        sheet,
        'bindColumns',
        columns.map((column, index) => ({
          name: column.props.dataField ?? String(index),
          displayName: column.props.headerText,
        })),
      );
    }
    if (props.dataSource !== previous.dataSource)
      invoke(sheet, 'setDataSource', props.dataSource ?? null);
    for (let index = 0; index < columns.length; index++)
      if (columns[index].props.autoFit) sheet.autoFitColumn(index);
    sheet.repaint();
  } finally {
    sheet.resumePaint();
  }
}
