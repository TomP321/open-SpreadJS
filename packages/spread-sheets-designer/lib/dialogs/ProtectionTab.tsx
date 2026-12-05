import { type FC } from 'react';
import { FormatCheck as Check } from './FormatCheck.tsx';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { T } from './t.ts';
import { fmt } from './format-labels.ts';

/* ---------------- Protection tab (task 43) ----------------
 * Trial layout: three checkboxes (Locked checked, Hidden unchecked, Allow Edit in Cell
 * checked) at 20px pitch and the two note paragraphs. Allow Edit in Cell writes the
 * `allowEditInCell` member (TASK 149 ex/fc-protection-allowedit-ok probe) — see applyFormatCells. */
export const ProtectionTab: FC = () => {
  const { data, update, designer } = useFormatDialogContext();
  return (
    <div className="gc-format-protection-layout">
      <Check
        className="gc-prot-locked"
        text={fmt(designer, 'locked', 'Locked')}
        checked={data.locked !== false}
        onChange={(v) => update('locked', v)}
      />
      <Check
        className="gc-prot-hidden"
        text={fmt(designer, 'hidden', 'Hidden')}
        checked={!!data.hidden}
        onChange={(v) => update('hidden', v)}
      />
      <Check
        className="gc-prot-allowedit"
        text={T('allowEditInCell', 'Allow Edit in Cell')}
        checked={data.allowEdit !== false}
        onChange={(v) => update('allowEdit', v)}
      />
      <div className="gc-prot-note gc-prot-note1">
        {fmt(
          designer,
          'protectionText',
          "Locking cells or hiding formulas has no effect until you protect the worksheet(Home tab, Cells group, 'Protect Sheet' button).",
        )}
      </div>
      <div className="gc-prot-note gc-prot-note2">
        {T(
          'allowEditInCellIndicatesWhetherTheCellCanEnterEditModeForEditing',
          'Allow Edit in Cell indicates whether the cell can enter edit mode for editing.',
        )}
      </div>
    </div>
  );
};
