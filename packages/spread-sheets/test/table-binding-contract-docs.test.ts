import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { tableBindingContractDocs } from '../scripts/table-binding-contract-docs.ts';

it('publishes original documentation for all eleven table and binding declarations with unchanged syntax', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets {',
    '  namespace Bindings { class CellBindingSource {} }',
    '  namespace DataRange { class DataRange {} class DataRangeManager {} }',
    '  namespace Tables {',
    '    class Table {} class TableManager {} class TableColumn {} class TableStyle {}',
    '    class TableTheme {} class TableThemes {} class CustomTableThemeManager {}',
    '    enum TableRemoveOptions { none = 0, keepData = 1, keepStyle = 2 }',
    '  }',
    '}',
    'declare namespace Other { class Table {} }',
  ].join('\n');
  const docs = tableBindingContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(11);
  expect(documented.match(/\/\*\*/g)).toHaveLength(11);
  expect(documented).toContain('scritture dirette sul foglio');
  expect(documented).toContain('indici relativi alla tabella');
  expect(documented).toContain('declare namespace Other { class Table {} }');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
