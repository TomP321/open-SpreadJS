import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { formattingContractDocs } from '../scripts/formatting-contract-docs.ts';

it('documents formatting classes, including callable constructors and gallery tables', () => {
  const contract = [
    'declare namespace GC.Spread.Formatter { class FormatterBase {} class GeneralFormatter {} }',
    'declare namespace GC.Spread.Common { class CultureInfo {} class CultureManager {} }',
    'declare namespace GC.Spread.Sheets {',
    '  class ColorScheme {} class Theme {} class ThemeFont {}',
    '  class ThemeColors {} class ThemeFonts {} class Themes {} class CustomThemeManagerBase {}',
    '}',
    'declare namespace Other { class Themes {} }',
  ].join('\n');
  const docs = formattingContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(11);
  for (const comment of docs.values())
    expect(documented).toContain(
      comment.split('\n')[0] === '/**'
        ? comment.split('\n')[1].trim()
        : comment,
    );
  expect(documented).toContain('Costruttore estendibile');
  expect(documented).toContain('Palette di colori predefinite e condivise');
  expect(documented).toContain('declare namespace Other { class Themes {} }');

  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
