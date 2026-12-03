/* TASK 144 (battery, 11 `*CellType` gallery keys): the trial opens a per-type SETTING
 * dialog when a Cell Types gallery item is executed (title "ButtonList CellType",
 * "File Upload", ...) and writes the type only on OK. These bodies render the editor's
 * own settings: `applySelectionCellType` (designer-sheet-dialogs.ts) fills the dialog
 * data from a fresh instance of the core cell-type class, so every string/number/boolean
 * entry of that data becomes one row here — label from the property name, control chosen
 * by value kind. All strings are ours (the official dialogs' fields are only observable
 * black-box through the type's public properties, which is exactly what we render). */
import React from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { DialogData } from '../designer-api.ts';
import { CustomCheckbox, CustomSelect } from './custom-widgets.tsx';

const META_KEYS = new Set(['dialogTitle', 'cellTypeCommand', 'commandName']);
const LABELS: Record<string, string> = {
  caption: 'Caption:', text: 'Text:', sourceList: 'Source List:', items: 'Items:',
  spacing: 'Spacing:', checkBoxType: 'CheckBox Type:', direction: 'Direction:',
  url: 'URL:', tooltip: 'Tooltip:', buttonStyle: 'Button Style:', backColor: 'Back Color:',
  foreColor: 'Fore Color:', hoverBackColor: 'Hover Back Color:', spellCheck: 'Spell Check:',
  disabled: 'Disabled:', allowOverflow: 'Allow Overflow:', editorType: 'Editor Type:',
  divergeDirectionValue: 'Diverge Direction:', lineBorderValue: 'Line Border:',
  formatStringValue: 'Format String Value:', sheet: 'Sheet:', row: 'Row:', col: 'Column:',
  rowCount: 'Row Count:', colCount: 'Column Count:', isCellShared: 'Is Cell Shared:',
  command: 'Command Name:', wordWrap: 'Word Wrap:', trimSpace: 'Trim Space:',
  showTooltip: 'Show Tooltip:', hitTestTransparent: 'Hit Test Transparent:',
};
const DIRECTION_OPTIONS = [
  { text: 'Horizontal', value: 'horizontal' }, { text: 'Vertical', value: 'vertical' },
];
const CHECKBOX_TYPE_OPTIONS = [
  { text: 'CheckBox', value: 'checkBox' }, { text: 'RadioButton', value: 'radioButton' },
];

export function CellTypeSettingBody({ data, update }: {
  designer: Designer;
  data: DialogData;
  update: (path: string | undefined, value: unknown) => void;
}): React.ReactElement {
  const keys = Object.keys(data).filter((key) => !META_KEYS.has(key));
  const row = (key: string): React.ReactElement => {
    const value = (data as Record<string, unknown>)[key];
    const label = LABELS[key] ?? (key[0].toUpperCase() + key.slice(1)) + ':';
    const select =
      key === 'direction' ? DIRECTION_OPTIONS :
      key === 'checkBoxType' ? CHECKBOX_TYPE_OPTIONS : null;
    return (
      <div key={key} className="gc-celltype-setting-row">
        <label className="gc-dialog-label" htmlFor={`gc-celltype-${key}`}>{label}</label>
        {typeof value === 'boolean' ? (
          <CustomCheckbox checked={value} label="" onChange={(next) => update(key, next)} />
        ) : select ? (
          <CustomSelect className="gc-dialog-select" ariaLabel={label}
            value={String(value ?? select[0].value)} options={select}
            onChange={(next) => update(key, String(next))} />
        ) : (
          <input id={`gc-celltype-${key}`} className="gc-dialog-input" type="text"
            value={String(value ?? '')} onChange={(event) => update(key, event.target.value)}
            aria-label={label.replace(/:$/, '')} />
        )}
      </div>
    );
  };
  return <div className="gc-celltype-setting-dialog">{keys.map(row)}</div>;
}
