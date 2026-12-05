import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { shapeEnumContractDocs } from '../scripts/shape-enum-contract-docs.ts';

it('publishes shape enum docs only in the intended namespace, without changing enum syntax', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets {',
    '  enum ImageLayout { center = 1 } enum HorizontalAlign { center = 1 }',
    '  namespace Shapes {',
    '    enum ArrowheadLength {} enum ArrowheadStyle {} enum ArrowheadWidth {} enum AutoShapeType {}',
    '    enum CompoundType {} enum ConnectorType {} enum FormControlType {} enum GradientFillType {}',
    '    enum HitTestLineEnd {} enum HitTestType {} enum HorizontalAlign { center = 1 }',
    '    enum LinearGradientFillDirection {} enum LineCapStyle {} enum LineJoinStyle {}',
    '    enum ListBoxSelectionType {} enum PresetLineDashStyle {} enum RadialGradientFillDirection {}',
    '    enum ResizeHandleType {} enum ResizeMode {} enum ShapeFillType {} enum SnapMode {}',
    '    enum TextDirection {} enum TextureFillAlignment {} enum TextureFillMirrorType {} enum VerticalAlign {}',
    '  }',
    '}',
    'declare namespace Other { enum TextDirection {} }',
  ].join('\n');
  const docs = shapeEnumContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(26);
  expect(documented.match(/\/\*\*/g)).toHaveLength(26);
  expect(documented).toContain(
    'le immagini flottanti usano contain per center',
  );
  expect(documented).toContain(
    'il rendering delle forme usa un unico tratteggio per qualsiasi codice diverso da zero',
  );
  expect(documented).toContain(
    'enum ImageLayout { center = 1 } enum HorizontalAlign { center = 1 }',
  );
  expect(documented).toContain(
    'declare namespace Other { enum TextDirection {} }',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
