import { Button, Input, Space } from 'antd';
import { useState, type FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { ICommand, CommandState } from '../../types.ts';
import { openRibbonMenu } from '../../app-helpers.ts';

export interface FontSizeControlProps {
  name: string;
  command: ICommand;
  state: CommandState;
  title: string;
}

export const FontSizeControl: FC<FontSizeControlProps> = ({
  name,
  state,
  title,
}) => {
  const designer = useDesigner();
  const [draft, setDraft] = useState<string | null>(null);
  const value = state.value ?? 11;
  const disabled = state.enabled === false || state.uiDisabled === true;
  return (
    <>
      <Space.Compact
        size="small"
        data-command={`ribbon.${name}`}
        className="gc-designer-ribbon-comboBox"
        role="group"
        aria-label={title}
      >
        <Input
          size="small"
          className="spinner-input"
          value={draft ?? String(value)}
          aria-label={title}
          disabled={disabled}
          onFocus={() => setDraft(String(value))}
          onChange={(event) => setDraft(event.target.value)}
          onPressEnter={() => {
            setDraft(null);
            designer.executeCommand(name, name, Number(draft ?? value));
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setDraft(null);
          }}
          onBlur={() => setDraft(null)}
        />
        <Button
          size="small"
          className="gc-designer-ribbon-list-btn gc-designer-fontsize-arrow"
          aria-label={title}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={designer.openMenu?.command === name}
          onClick={(event) => {
            // The size list opens under the whole combo (input + caret), like the font family list.
            const combo =
              event.currentTarget.parentElement ?? event.currentTarget;
            openRibbonMenu(
              designer,
              name,
              combo.getBoundingClientRect(),
              combo,
            );
          }}
        >
          <span
            className="gc-designer-editable-select-icon"
            aria-hidden="true"
          />
        </Button>
      </Space.Compact>
    </>
  );
};
