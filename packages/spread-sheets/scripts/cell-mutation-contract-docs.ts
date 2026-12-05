import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie le dichiarazioni originali delle opzioni per gli appunti, le modifiche agli intervalli e lo stato delle celle. */
export function cellMutationContractDocs(): Map<string, string> {
  const names = [
    'ClearPendingChangeType',
    'ClipboardActionType',
    'ClipboardPasteOptions',
    'CopyPasteHeaderOptions',
    'CopyToOptions',
    'InsertShiftCell',
    'InvalidOperationType',
    'PasteOperationOptions',
    'RangeChangedAction',
    'ReferenceStyle',
    'StorageType',
    'TransformScope',
    'UsedRangeType',
    'ValueType',
  ];
  const docs = new Map<string, string>();
  for (const name of names) {
    const path = `GC.Spread.Sheets.${name}`;
    docs.set(path, originalDeclarationDoc(path, 'generated/enums.ts'));
  }
  return docs;
}
