import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { reportScenarioContractDocs } from '../scripts/report-scenario-contract-docs.ts';

it('publishes report, template and scenario documentation without changing the contract syntax', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = reportScenarioContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(5);
  expect(documented.match(/\/\*\*/g)).toHaveLength(5);
  expect(documented).toContain('foglio generato da un template riutilizzabile');
  expect(documented).toContain(
    'le impostazioni del layout sono conservate ma la renderizzazione del report che le usa non è implementata',
  );
  expect(documented).toContain(
    'ScenarioChanging e ScenarioChanged non sono emessi',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
