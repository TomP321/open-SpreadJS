import type { Worksheet } from '../worksheet.ts';
import { type JsonRecord } from '../serialization.ts';
import { clone } from '../primitives.ts';

export function extraJSONFromJSON(sheet: Worksheet, json: JsonRecord): void {
    const known = new Set([
      'name',
      'rowCount',
      'columnCount',
      'rowHeaderColCount',
      'colHeaderRowCount',
      'activeRow',
      'activeCol',
      'data',
      'rowHeaderData',
      'colHeaderData',
      'rows',
      'columns',
      'rowHeaderColInfos',
      'colHeaderRowInfos',
      'defaultData',
      'spans',
      'rowHeaderSpan',
      'colHeaderSpan',
      'selections',
      'comments',
      'c',
      'threadedComments',
      'validations',
      'conditionalFormats',
      'cellStates',
      'tables',
      'pivotTables',
      'slicers',
      'rowFilter',
      'rowOutlines',
      'columnOutlines',
      'namedStyles',
      'names',
      'defaults',
      'index',
      'order',
      'isSelected',
      'printInfo',
      'sharedFormulas',
      'sortState',
      'backgroundImage',
      'gantt',
      ...Object.keys(sheet.settings),
      ...Object.keys(sheet.options),
    ]);
    sheet.extraJSON = Object.fromEntries(
      Object.entries(json)
        .filter(([key]) => !known.has(key))
        .map(([key, value]) => [key, clone(value)]),
    );
}
