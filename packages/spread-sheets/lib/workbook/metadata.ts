import { clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import workbookDefaults from '../workbook-defaults.json';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function defaultMetadata(): JsonRecord {
  return {
    users: [
      {
        id: `{${(
          globalThis.crypto?.randomUUID?.() ??
          'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const n = Math.floor(Math.random() * 16);
            return (c === 'x' ? n : (n & 3) | 8).toString(16);
          })
        ).toUpperCase()}}`,
        name: 'Guest',
        color: '#26A69A',
      },
    ],
    sheetTabCount: 0,
    namedPatterns: {},
    scenarioAdditionalInfo: { appliedScenarios: {}, baseValues: {} },
    dataManager: { tables: [], relationships: [] },
  };
}

export function restoreExtraMetadata(this: Workbook, json: JsonRecord): void {
  const state = workbookState(this);
  const known = new Set([
    'version',
    'name',
    'docProps',
    'sheetCount',
    'sheets',
    'sheetTabs',
    'sheetTabCount',
    'sheetTabStylesMap',
    'tableStyles',
    'pivotCaches',
    'slicerCaches',
    'dataManager',
    'namedStyles',
    'namedCellTemplates',
    'names',
    'externalReference',
    'startSheetIndex',
    'activeSheetIndex',
    'sparklineExs',
    'scenarios',
    'scenarioAdditionalInfo',
    ...Object.keys(workbookDefaults),
  ]);
  state.extraJSON = {
    ...defaultMetadata(),
    ...Object.fromEntries(
      Object.entries(json)
        .filter(([key]) => !known.has(key))
        .map(([key, value]) => [key, clone(value)]),
    ),
  };
}
