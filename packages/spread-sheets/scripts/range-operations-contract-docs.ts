import { originalDeclarationDoc } from './contract-docs.ts';

const rangeOperationEnums = {
  AutoMerge: ['AutoMergeDirection', 'AutoMergeMode', 'SelectionMode'],
  Fill: ['AutoFillType', 'FillDateUnit', 'FillDirection', 'FillSeries', 'FillType'],
  Search: ['SearchFlags', 'SearchFoundFlags', 'SearchOrder'],
};

/** Collect search record and range-operation enum docs from the core implementation. */
export function rangeOperationsContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  const sheets = 'GC.Spread.Sheets';
  for (const name of ['SearchCondition', 'SearchResult']) {
    docs.set(`${sheets}.Search.${name}`, originalDeclarationDoc(name, 'search/records.ts'));
  }
  for (const [namespace, names] of Object.entries(rangeOperationEnums)) {
    for (const name of names) {
      const path = `${sheets}.${namespace}.${name}`;
      docs.set(path, originalDeclarationDoc(path, 'generated/enums.ts'));
    }
  }
  return docs;
}
