import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { reportScenarioContractDocs } from '../scripts/report-scenario-contract-docs.ts';

it('publishes report, template and scenario documentation without changing the contract syntax', () => {
  const contract = fs.readFileSync(new URL('../lib/generated/contract.txt', import.meta.url), 'utf8');
  const docs = reportScenarioContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(5);
  expect(documented.match(/\/\*\*/g)).toHaveLength(5);
  expect(documented).toContain('worksheet generated from a reusable template');
  expect(documented).toContain('Layout settings are preserved but report rendering with them is not implemented');
  expect(documented).toContain('ScenarioChanging and ScenarioChanged are not emitted');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true));
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
