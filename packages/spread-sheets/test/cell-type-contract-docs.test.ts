import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { cellTypeContractDocs } from '../scripts/cell-type-contract-docs.ts';

it('publishes cell-type and state documentation for qualified declarations without changing syntax', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets {',
    '  namespace CellTypes {',
    '    class Base {} class Button {} class ButtonList {} class CheckBox {}',
    '    class CheckBoxList {} class ColumnHeader {} class ComboBox {} class Corner {}',
    '    class DataObject {} class Diagonal {} class FileUpload {} class HyperLink {}',
    '    class RadioButtonList {} class RangeTemplate {} class RowHeader {} class Text {}',
    '    enum CheckBoxTextAlign {} enum Direction {} enum DivergeDirection {}',
    '    enum EditorType {} enum EditorValueType {} enum HyperLinkTargetType {}',
    '    enum SelectionMode {} enum TextAlign {}',
    '  }',
    '  namespace CellState { class CellStateManager {} }',
    '  enum CellStatesType {}',
    '}',
    'declare namespace Other { class Button {} enum SelectionMode {} }',
  ].join('\n');
  const docs = cellTypeContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(26);
  expect(docs.get('GC.Spread.Sheets.CellTypes.SelectionMode')).toContain(
    'Codici della modalità di selezione della lista di pulsanti',
  );
  expect(documented.match(/\/\*\*/g)).toHaveLength(26);
  expect(documented).toContain(
    'non sono implementati caricamento, anteprima, download',
  );
  expect(documented).toContain('dirty e invalidFormula non vengono valutati');
  expect(documented).toContain(
    'declare namespace Other { class Button {} enum SelectionMode {} }',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
