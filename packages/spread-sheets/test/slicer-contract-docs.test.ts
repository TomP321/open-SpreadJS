import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { slicerContractDocs } from '../scripts/slicer-contract-docs.ts';

it('publishes original slicer class and enum documentation in both qualified namespaces without changing signatures', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets.Slicers {',
    '  class CustomSlicerThemeManager {} class CustomTimelineThemeManager {}',
    '  class DOMTableSlicer {} class ItemSlicer {} class Slicer {} class SlicerCollection {}',
    '  class SlicerBorder {} class SlicerStyle {} class SlicerStyleInfo {} class SlicerStyles {}',
    '  class TableSlicerData {} class TimelineStyle {} class TimelineStyles {}',
    '  enum SlicerType { table = "table" } enum TimelineLevel { months = 3 }',
    '}',
    'declare namespace GC.Spread.Slicers {',
    '  class GeneralSlicerData {}',
    '  enum FilteredOutDataType { all = 0 } enum SlicerAggregateType { sum = 9 }',
    '}',
    'declare namespace Unrelated { class Slicer {} }',
  ].join('\n');
  const docs = slicerContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(18);
  expect(documented.match(/\/\*\*/g)).toHaveLength(18);
  expect(documented).toContain(
    'Parziale: memorizza le impostazioni ma non associa un modello dati',
  );
  expect(documented).toContain(
    'i valori distinti vengono raggruppati per testo visualizzato',
  );
  expect(documented).toContain(
    'Registro del workbook degli stili slicer personalizzati, con distinzione tra maiuscole e minuscole',
  );
  expect(documented).toContain(
    'declare namespace Unrelated { class Slicer {} }',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
