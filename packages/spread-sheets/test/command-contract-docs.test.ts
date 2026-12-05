import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { commandContractDocs } from '../scripts/command-contract-docs.ts';

it('publishes original command, enum, transaction and event documentation without changing declarations', () => {
  const contract = [
    'declare namespace GC.Spread.Commands { class CommandManager {} class UndoManager {} enum Key { enter = 13 } }',
    'declare namespace GC.Spread.Common { class Events {} class UserManager {} }',
    'declare namespace GC.Spread.Sheets {',
    '  class Events {}',
    '  namespace Commands {',
    '    function startTransaction(): void;',
    '    function endTransaction(): void;',
    '    function undoTransaction(): void;',
    '  }',
    '}',
    'declare namespace Other { enum Key { enter = 13 } function startTransaction(): void; }',
  ].join('\n');
  const docs = commandContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(9);
  expect(documented).toContain('Codici numerici dei tasti');
  expect(documented).toContain(
    'Avvia la registrazione delle modifiche alle celle',
  );
  expect(documented).toContain('Catalogo dei nomi degli eventi comuni');
  expect(documented).toContain('Nomi usati per registrare gli handler');
  expect(documented.match(/\/\*\*/g)).toHaveLength(9);
  expect(documented).toContain(
    'declare namespace Other { enum Key { enter = 13 } function startTransaction(): void; }',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
