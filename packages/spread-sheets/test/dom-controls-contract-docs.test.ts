import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { domControlsContractDocs } from '../scripts/dom-controls-contract-docs.ts';

it('publishes DOM controls and qualified host lookups without changing contract syntax', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets {',
    '  function findControl(): void;',
    '  namespace ContextMenu { class ContextMenu {} class MenuView {} }',
    '  namespace FormulaPanel { class FormulaEditor {} function findControl(): void; }',
    '  namespace FormulaTextBox { class FormulaTextBox {} function findControl(): void; }',
    '  namespace NameBox { class NameBox {} function findControl(): void; }',
    '  namespace StatusBar { class StatusBar {} class StatusItem {} function findControl(): void; }',
    '  namespace Touch { class TouchToolStrip {} class TouchToolStripItem {} class TouchToolStripSeparator {} }',
    '  namespace Unrelated { function findControl(): void; }',
    '}',
  ].join('\n');
  const docs = domControlsContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(15);
  expect(documented.match(/\/\*\*/g)).toHaveLength(15);
  expect(documented).toContain(
    "Cerca un workbook per l'esatto elemento host registrato",
  );
  expect(documented).toContain(
    "Cerca un FormulaEditor sull'esatto elemento host",
  );
  expect(
    documented.match(/condividono questo registro senza filtro per tipo/g),
  ).toHaveLength(3);
  expect(documented).toContain(
    'namespace Unrelated { function findControl(): void; }',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
