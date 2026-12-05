import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { drawingContractDocs } from '../scripts/drawing-contract-docs.ts';

it('publishes drawing class docs only at the qualified declarations and preserves their types', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets.FloatingObjects {',
    '  class FloatingObject {} class FloatingObjectCollection {} class Picture extends FloatingObject {}',
    '}',
    'declare namespace GC.Spread.Sheets.Shapes {',
    '  class ShapeBase {} class Shape extends ShapeBase {} class GroupShape extends ShapeBase {}',
    '  class CameraShape extends ShapeBase {} class ConnectorShape extends ShapeBase {}',
    '  class PictureShape extends ShapeBase {} class FormControlShape extends Shape {}',
    '  class ShapeCollection { add(name: string): Shape; } class ShapeStyle {}',
    '}',
    'declare namespace GC.Spread.Sheets.CellTypes { class Picture {} }',
  ].join('\n');
  const docs = drawingContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(12);
  expect(documented.match(/\/\*\*/g)).toHaveLength(12);
  expect(documented).toContain(
    'Elemento DOM ancorato sopra le celle del foglio',
  );
  expect(documented).toContain(
    "l'anteprima in tempo reale campiona il canvas attualmente disegnato",
  );
  expect(documented).toContain(
    'ridimensionarlo scala il layout al momento del raggruppamento',
  );
  expect(documented).toContain(
    'declare namespace GC.Spread.Sheets.CellTypes { class Picture {} }',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
