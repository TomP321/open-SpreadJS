import { useRef, useState } from 'react';
import { useDesigner } from './store.ts';
import { columnName } from './app-helpers.ts';
import { parseNameBoxEntry, resolveReference } from './dialogs/GoToDialogs.tsx';
import { messageText } from './resolve.ts';

export function useFormulaBarName(displayName: string) {
  const designer = useDesigner();
  const [nameValue, setNameValue] = useState(displayName);
  // TASK 147 (battery nameBox.typedInvalid): the trial restores the box to the text it SHOWED
  // before the invalid edit (which can be a defined NAME like "MyName", not the cell reference),
  // so the last committed box text is tracked separately from the recomputed display name.
  const committedName = useRef(displayName);
  const syncName = (): void => {
    committedName.current = displayName;
    setNameValue(displayName);
  };
  const handleNameCommit = (): void => {
    // TASK 147/159/161: navigate or define a name, restoring the last valid text on invalid input.
    const plainReference =
      !!parseNameBoxEntry(designer, nameValue) ||
      (() => {
        const target = resolveReference(designer, nameValue);
        return !!target && !target.name;
      })();
    if (!designer.commitReference(nameValue)) {
      designer.showMessageBox(
        messageText(
          designer,
          'nameBoxInvalid',
          'You must enter a valid reference you want to go to, or type a valid name for the selection.',
        ),
        messageText(designer, 'designerDialogTitle', 'SpreadJS Designer'),
        3,
      );
      setNameValue(committedName.current);
    } else if (nameValue !== '') {
      if (plainReference) {
        const now = designer.getWorkbook().getActiveSheet();
        const address = `${columnName(Math.max(0, now.getActiveColumnIndex()))}${Math.max(0, now.getActiveRowIndex()) + 1}`;
        committedName.current = address;
        setNameValue(address);
      } else {
        committedName.current = nameValue;
      }
    }
  };
  return { nameValue, setNameValue, syncName, handleNameCommit };
}
