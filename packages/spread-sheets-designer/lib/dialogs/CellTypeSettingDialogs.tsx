/* TASK 144 (battery, 11 `*CellType` gallery keys): the trial opens a per-type SETTING
 * dialog when a Cell Types gallery item is executed (title "ButtonList CellType",
 * "File Upload", ...) and writes the type only on OK. These bodies render the editor's
 * own settings: `applySelectionCellType` (designer-sheet-dialogs.ts) fills the dialog
 * data from a fresh instance of the core cell-type class, so every string/number/boolean
 * entry of that data becomes one row here — label from the property name, control chosen
 * by value kind. All strings are ours (the official dialogs' fields are only observable
 * black-box through the type's public properties, which is exactly what we render). */
import type { FC } from 'react';
import { Flex } from 'antd';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { DialogData } from '../designer-api.ts';
import { CellTypeSettingRow } from './CellTypeSettingRow.tsx';

const META_KEYS = new Set(['dialogTitle', 'cellTypeCommand', 'commandName']);
interface CellTypeSettingBodyProps {
  designer: Designer;
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
}

export const CellTypeSettingBody: FC<CellTypeSettingBodyProps> = ({
  data,
  update,
}) => {
  const keys = Object.keys(data).filter((key) => !META_KEYS.has(key));
  return (
    <Flex
      vertical
      gap="small"
      className="gc-celltype-setting-dialog"
      style={{ minWidth: 0 }}
    >
      {keys.map((fieldKey) => (
        <CellTypeSettingRow
          key={fieldKey}
          fieldKey={fieldKey}
          value={data[fieldKey]}
          update={update}
        />
      ))}
    </Flex>
  );
};
