import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { ganttContractDocs } from '../scripts/gantt-contract-docs.ts';

it('publishes the Gantt declarations with original documentation and identical types', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = ganttContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(20);
  expect(documented.match(/\/\*\*/g)).toHaveLength(20);
  expect(documented).toContain('prevale la prima eccezione corrispondente');
  expect(documented).toContain(
    'Non implementati lo scorrimento del viewport e lo zoom automatico o per intervallo',
  );
  expect(documented).toContain(
    'topMiddleBottom usa quella superiore e quella inferiore',
  );
  const printer = ts.createPrinter({ removeComments: true });
  const withoutComments = (source: string) =>
    printer.printFile(
      ts.createSourceFile(
        'contract.d.ts',
        source,
        ts.ScriptTarget.Latest,
        true,
      ),
    );
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
