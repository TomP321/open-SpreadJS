import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { cellExtrasContractDocs } from '../scripts/cell-extras-contract-docs.ts';

it('publishes cell-adornment, editor and mask documentation without changing syntax', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets {',
    '  enum ButtonImageType {} enum ButtonPosition {} enum ButtonVisibility {}',
    '  enum CalendarPage {} enum CalendarStartDay {} enum CaptionAlignment {} enum CornerPosition {}',
    '  enum DropdownListValue {} enum DropDownType {} enum EditorStatus {} enum IconPosition {}',
    '  enum ImeMode {} enum LabelAlignment {} enum LabelVisibility {} enum LayoutDirection {} enum LayoutDisplayAs {}',
    '  namespace InputMask { function getNamedPatterns(): object[]; function namedPattern(name: string): string; function validatePattern(pattern: string): object; }',
    '}',
    'declare namespace Other { enum ButtonPosition {} function validatePattern(): void; }',
  ].join('\n');
  const docs = cellExtrasContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(19);
  expect(documented.match(/\/\*\*/g)).toHaveLength(19);
  expect(documented).toContain('il selettore non si apre automaticamente');
  expect(documented).toContain('La registrazione non valida il pattern');
  expect(documented).toContain(
    'declare namespace Other { enum ButtonPosition {} function validatePattern(): void; }',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
