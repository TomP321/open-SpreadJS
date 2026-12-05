import { Button, Flex, Input, Popover, Typography } from 'antd';
import { type FC, type KeyboardEvent, useRef, useState } from 'react';
import { useDesigner } from './store.ts';
import { definedNames } from './defined-names.ts';
import { applySelection, resolveReference } from './dialogs/GoToDialogs.tsx';
import { resolveText } from './resolve.ts';
import { DropdownTriangle } from './ribbon/shell/DropdownTriangle.tsx';

interface FormulaNameBoxProps {
  value: string;
  onChange: (value: string) => void;
  onCommit: () => void;
}

/** The name box accepts both references and names, including names not yet defined. */
export const FormulaNameBox: FC<FormulaNameBoxProps> = ({
  value,
  onChange,
  onCommit,
}) => {
  const designer = useDesigner();
  const [open, setOpen] = useState(false);
  const justFocused = useRef(false);
  const workbook = designer.getWorkbook();
  const sheet = workbook.getActiveSheet();
  const label =
    resolveText('${res.panels.nameBox}', designer.resources) || 'Name Box';
  const dropdownLabel =
    resolveText('${res.panels.nameBoxDropdown}', designer.resources) ||
    'Name Box Dropdown';
  const names = open
    ? definedNames(workbook).filter(
        (entry) => entry.scope === 'Workbook' || entry.scope === sheet.name(),
      )
    : [];
  const handleSelection = (name: string): void => {
    setOpen(false);
    const resolved = resolveReference(designer, name);
    if (!resolved) return;
    applySelection(
      designer,
      resolved.sheet,
      [resolved.bounds],
      resolved.bounds,
    );
    designer.setNameBoxSelection(
      name,
      resolved.bounds.row,
      resolved.bounds.col,
    );
    designer.invalidate();
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Escape' && open) {
      event.stopPropagation();
      setOpen(false);
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      setOpen(false);
      onCommit();
      event.currentTarget.blur();
    }
  };
  const content = (
    <Flex
      className="gc-name-box-options"
      vertical
      role="listbox"
      aria-label={dropdownLabel}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          setOpen(false);
        }
      }}
    >
      {names.map((entry) => (
        <Button
          key={entry.id}
          type="text"
          size="small"
          role="option"
          aria-selected={value === entry.name}
          onClick={() => handleSelection(entry.name)}
        >
          {entry.name}
        </Button>
      ))}
      {!names.length && (
        <Typography.Text type="secondary">
          {resolveText('${res.panels.noNamesDefined}', designer.resources) ||
            'There are no names defined.'}
        </Typography.Text>
      )}
    </Flex>
  );
  return (
    <Flex className="gc-designer-formula-bar-nameBox" align="center">
      <Input
        className="gc-name-box-selector"
        size="small"
        variant="borderless"
        value={value}
        aria-label={label}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        onChange={(event) => onChange(event.target.value)}
        onFocus={(event) => {
          justFocused.current = true;
          event.currentTarget.select();
        }}
        onBlur={() => {
          justFocused.current = false;
        }}
        onMouseUp={(event) => {
          if (justFocused.current) {
            justFocused.current = false;
            event.preventDefault();
          }
        }}
        onKeyDown={handleKeyDown}
      />
      <Popover
        trigger="click"
        placement="bottomRight"
        open={open}
        onOpenChange={setOpen}
        destroyOnHidden
        content={content}
      >
        <Button
          size="small"
          type="text"
          className="gc-name-box-dropdown"
          aria-label={dropdownLabel}
          aria-expanded={open}
          aria-haspopup="listbox"
          onKeyDown={(event) => {
            if (event.key === 'Escape') setOpen(false);
          }}
        >
          <DropdownTriangle />
        </Button>
      </Popover>
    </Flex>
  );
};
