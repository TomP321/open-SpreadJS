import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { pivotClassContractDocs } from '../scripts/pivot-class-contract-docs.ts';

it('publishes the report, merged view namespace, registry, panel, themes and slicer docs without changing types', () => {
  const contract = [
    'declare namespace GC.Spread.Pivot {',
    '  class PivotTable {}',
    '  namespace PivotTable { class PivotTableViewManager {} }',
    '  class PivotPanel {} class PivotTableStyle {} class PivotTableTheme {}',
    '  class PivotTableThemes {} class CustomPivotTableThemeManager {}',
    '  class PivotTableItemSlicer {} class PivotTableTimelineSlicer {}',
    '}',
    'declare namespace GC.Spread.Sheets { class PivotTableManager {} }',
    'declare namespace GC.Pivot { class PivotTable {} }',
  ].join('\n');
  const docs = pivotClassContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(10);
  expect(documented.match(/\/\*\*/g)).toHaveLength(10);
  expect(documented).toContain('Riepiloga i record sorgente');
  expect(documented).toContain('Snapshot con nome');
  expect(documented).toContain('Registro dei report pivot del singolo foglio');
  expect(documented).toContain(
    'declare namespace GC.Pivot { class PivotTable {} }',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
