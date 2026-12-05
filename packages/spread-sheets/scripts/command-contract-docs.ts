import { originalDeclarationDoc } from './contract-docs.ts';

const sources: Record<string, { name: string; file: string }> = {
  'GC.Spread.Commands.CommandManager': {
    name: 'CommandManager',
    file: 'command-manager.ts',
  },
  'GC.Spread.Commands.UndoManager': {
    name: 'UndoManager',
    file: 'undo-manager.ts',
  },
  'GC.Spread.Commands.Key': { name: 'Key', file: 'generated/enums.ts' },
  'GC.Spread.Common.Events': { name: 'CommonEvents', file: 'common-events.ts' },
  'GC.Spread.Common.UserManager': {
    name: 'UserManager',
    file: 'user-manager.ts',
  },
  'GC.Spread.Sheets.Events': { name: 'Events', file: 'event-names.ts' },
  'GC.Spread.Sheets.Commands.startTransaction': {
    name: 'startTransaction',
    file: 'transactions/stack.ts',
  },
  'GC.Spread.Sheets.Commands.endTransaction': {
    name: 'endTransaction',
    file: 'transactions/stack.ts',
  },
  'GC.Spread.Sheets.Commands.undoTransaction': {
    name: 'undoTransaction',
    file: 'transactions/stack.ts',
  },
};

/** JSDoc originali delle API di comandi, eventi e identità utente. */
export function commandContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [qualifiedName, { name, file }] of Object.entries(sources)) {
    docs.set(qualifiedName, originalDeclarationDoc(name, file));
  }
  return docs;
}
