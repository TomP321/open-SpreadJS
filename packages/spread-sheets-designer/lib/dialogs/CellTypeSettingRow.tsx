import { Checkbox, Flex, Input, theme } from 'antd';
import type { FC, ReactNode } from 'react';
import { DialogCombo } from './DialogCombo.tsx';

const LABELS: Record<string, string> = {
  caption: 'Caption:',
  text: 'Text:',
  sourceList: 'Source List:',
  items: 'Items:',
  spacing: 'Spacing:',
  checkBoxType: 'CheckBox Type:',
  direction: 'Direction:',
  url: 'URL:',
  tooltip: 'Tooltip:',
  buttonStyle: 'Button Style:',
  backColor: 'Back Color:',
  foreColor: 'Fore Color:',
  hoverBackColor: 'Hover Back Color:',
  spellCheck: 'Spell Check:',
  disabled: 'Disabled:',
  allowOverflow: 'Allow Overflow:',
  editorType: 'Editor Type:',
  divergeDirectionValue: 'Diverge Direction:',
  lineBorderValue: 'Line Border:',
  formatStringValue: 'Format String Value:',
  sheet: 'Sheet:',
  row: 'Row:',
  col: 'Column:',
  rowCount: 'Row Count:',
  colCount: 'Column Count:',
  isCellShared: 'Is Cell Shared:',
  command: 'Command Name:',
  wordWrap: 'Word Wrap:',
  trimSpace: 'Trim Space:',
  showTooltip: 'Show Tooltip:',
  hitTestTransparent: 'Hit Test Transparent:',
};
const DIRECTION_OPTIONS = [
  { text: 'Horizontal', value: 'horizontal' },
  { text: 'Vertical', value: 'vertical' },
];
const CHECKBOX_TYPE_OPTIONS = [
  { text: 'CheckBox', value: 'checkBox' },
  { text: 'RadioButton', value: 'radioButton' },
];

interface CellTypeSettingRowProps {
  fieldKey: string;
  value: unknown;
  update: (path: string | undefined, value: unknown) => void;
}

export const CellTypeSettingRow: FC<CellTypeSettingRowProps> = ({
  fieldKey,
  value,
  update,
}) => {
  const { token } = theme.useToken();
  const editorStyle = { flex: `1 1 ${token.controlHeight * 6}px`, minWidth: 0 };
  const label =
    LABELS[fieldKey] ?? fieldKey[0].toUpperCase() + fieldKey.slice(1) + ':';
  const inputId = `gc-celltype-${fieldKey}`;
  const options =
    fieldKey === 'direction' ? DIRECTION_OPTIONS : CHECKBOX_TYPE_OPTIONS;
  let editor: ReactNode;
  if (typeof value === 'boolean') {
    editor = (
      <Checkbox
        id={inputId}
        checked={value}
        aria-label={label}
        tabIndex={-1}
        onChange={(event) => update(fieldKey, event.target.checked)}
        onKeyDown={(event) => {
          if (event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            update(fieldKey, !value);
          }
        }}
      />
    );
  } else if (fieldKey === 'direction' || fieldKey === 'checkBoxType') {
    editor = (
      <DialogCombo
        ariaLabel={label}
        style={editorStyle}
        value={String(value ?? options[0].value)}
        options={options}
        onChange={(next) => update(fieldKey, String(next))}
      />
    );
  } else {
    editor = (
      <Input
        size="small"
        id={inputId}
        style={editorStyle}
        className="gc-dialog-input gc-template-input"
        type="text"
        value={String(value ?? '')}
        onChange={(event) => update(fieldKey, event.target.value)}
        aria-label={label.replace(/:$/, '')}
      />
    );
  }
  return (
    <Flex wrap align="center" gap="small" className="gc-celltype-setting-row">
      <label
        className="gc-dialog-label"
        htmlFor={inputId}
        style={{
          flex: `0 1 ${token.controlHeight * 4}px`,
          overflowWrap: 'anywhere',
        }}
      >
        {label}
      </label>
      {editor}
    </Flex>
  );
};
