import { tableSheetCommands } from './tablesheet/commands.ts';
import { commandConstants } from './command-constants.ts';
import {
  startTransaction,
  endTransaction,
  undoTransaction,
} from './transactions.ts';
import {
  getNamedPatterns,
  namedPattern,
  validatePattern,
} from './features/input-mask.ts';
import {
  FormulaTextBox,
  NameBox,
  StatusBar,
  StatusItem,
  findControl,
} from './features/controls.ts';
import {
  Commands as formulaPanelCommands,
  FormulaEditor as FormulaPanelEditor,
  findControl as formulaPanelFindControl,
} from './features/formula-panel.ts';
import { ioNamespace } from './io-core.ts';
import { Collaboration } from './collaboration.ts';
import { CellBindingSource } from './features/binding.ts';
import { GC as Enums } from './generated/enums.ts';
import { CalcEngineApi, GlobalCalcEngineApi } from './calc/api.ts';

export function sheetControls() {
  return {
    CalcEngine: {
      // Optional enum namespaces may be supplied by generated contract revisions.
      ...(Enums.Spread.Sheets as { CalcEngine?: object }).CalcEngine,
      ...CalcEngineApi,
      Functions: GlobalCalcEngineApi.Functions,
    },
    Commands: {
      ...commandConstants,
      ...tableSheetCommands,
      startTransaction,
      endTransaction,
      undoTransaction,
    },
    InputMask: { getNamedPatterns, namedPattern, validatePattern },
    FormulaPanel: {
      FormulaEditor: FormulaPanelEditor,
      findControl: formulaPanelFindControl,
      Commands: formulaPanelCommands,
    },
    Collaboration: { ...Enums.Spread.Sheets.Collaboration, Collaboration },
    // IO is merged even when the generated enum namespace has no IO member.
    IO: { ...(Enums.Spread.Sheets as { IO?: object }).IO, ...ioNamespace },
    FormulaTextBox: { FormulaTextBox, findControl },
    NameBox: { NameBox, findControl },
    StatusBar: { StatusBar, StatusItem, findControl },
    Bindings: { CellBindingSource },
  };
}
