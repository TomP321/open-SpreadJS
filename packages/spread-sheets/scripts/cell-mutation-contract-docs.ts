import { originalDeclarationDoc } from './contract-docs.ts';

/** Collect the original declarations for clipboard, range mutation and cell state options. */
export function cellMutationContractDocs(): Map<string, string> {
  const names = [
    'ClearPendingChangeType', 'ClipboardActionType', 'ClipboardPasteOptions',
    'CopyPasteHeaderOptions', 'CopyToOptions', 'InsertShiftCell', 'InvalidOperationType',
    'PasteOperationOptions', 'RangeChangedAction', 'ReferenceStyle', 'StorageType',
    'TransformScope', 'UsedRangeType', 'ValueType',
  ];
  const docs = new Map<string, string>();
  for (const name of names) {
    const path = `GC.Spread.Sheets.${name}`;
    docs.set(path, originalDeclarationDoc(path, 'generated/enums.ts'));
  }
  return docs;
}
