import { Button, Input, Space, Tooltip, Typography, theme } from 'antd';
import { useRef, useState, type FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { ICommand, CommandState } from '../../types.ts';
import { openRibbonMenu } from '../../app-helpers.ts';
import { localizedText } from '../../resolve.ts';

export interface ComboBoxControlProps {
  name: string;
  command: ICommand;
  state: CommandState;
  title: string;
  text?: string;
  editable: boolean;
}

export const ComboBoxControl: FC<ComboBoxControlProps> = ({ name, command, state, title }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const owner = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const value = state.value ?? '';
  const printSize = name === 'fitPageWidth' || name === 'fitPageTall';
  const staticChoice = printSize || name === 'sparklineWeight';
  const disabled = state.enabled === false || state.uiDisabled === true;
  const expanded = designer.openMenu?.command === name;
  const tabStop = name === 'fontFamily' || name === 'ribbonNumberFormat';
  let display = String(value);
  if (printSize) display = localizedText(designer.resources, display, 'ribbon.commandTexts');
  else if (name === 'ribbonNumberFormat') display = state.text || display;
  const handleOpen = (): void => {
    if (disabled || !owner.current) return;
    openRibbonMenu(designer, name, owner.current.getBoundingClientRect(), owner.current);
  };
  const handleInputClick = name === 'ribbonNumberFormat' ? handleOpen : undefined;
  const handleCommit = (): void => {
    if (disabled) return;
    const next = draft ?? String(value);
    setDraft(null);
    designer.executeCommand(name, name, name === 'fontSize' ? Number(next) : next);
  };
  return (
    <Tooltip title={title} placement="bottom" zIndex={10001}>
      <div ref={owner} role="combobox" aria-label={title} aria-expanded={expanded}
        aria-disabled={disabled || undefined} tabIndex={tabStop && !disabled ? 0 : undefined}
        data-command={`ribbon.${name}`}
        style={{ width: command.comboWidth ?? (name === 'fontSize' ? token.controlHeight : token.controlHeight * 3.125), flexShrink: 0 }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && (event.target === event.currentTarget || event.altKey)) {
            event.preventDefault();
            handleOpen();
          }
        }}>
        <Space.Compact block size="small">
          {staticChoice ? (
            <Button block disabled={disabled} aria-label={title} aria-haspopup="listbox"
              aria-expanded={expanded} onClick={handleOpen} style={{ minWidth: 0 }}
              icon={<span aria-hidden="true">▾</span>} iconPlacement="end">
              <Typography.Text ellipsis>{display}</Typography.Text>
            </Button>
          ) : (
            <Input size="small" aria-label={title} disabled={disabled} value={draft ?? display}
              onClick={handleInputClick}
              onFocus={() => setDraft(String(value))}
              onChange={(event) => setDraft(event.target.value)}
              onPressEnter={handleCommit}
              onKeyDown={(event) => { if (event.key === 'Escape') setDraft(null); }}
              onBlur={() => setDraft(null)} />
          )}
          {!staticChoice && name !== 'fontSize' && (
            <Button size="small" className="gc-designer-ribbon-toolbar-group-list-item-arrow"
              aria-label={title} aria-haspopup="listbox" aria-expanded={expanded}
              disabled={disabled} onClick={handleOpen}>▾</Button>
          )}
        </Space.Compact>
      </div>
    </Tooltip>
  );
};
