import { Button, Input, Space, Tooltip, theme } from 'antd';
import { useState, type FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { ICommand, CommandState } from '../../types.ts';

export interface FontSizeControlProps {
  name: string;
  command: ICommand;
  state: CommandState;
  title: string;
}

export const FontSizeControl: FC<FontSizeControlProps> = ({ name, state, title }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const [draft, setDraft] = useState<string | null>(null);
  const value = state.value ?? 11;
  const disabled = state.enabled === false || state.uiDisabled === true;
  return (
    <Tooltip title={title} placement="bottom" zIndex={10001}>
      <Space.Compact size="small" data-command={`ribbon.${name}`}
        style={{ width: Math.max(token.controlHeight * 1.75, token.fontSize * 4), flexShrink: 0 }}>
        <Input size="small" value={draft ?? String(value)} aria-label={title} disabled={disabled}
          onFocus={() => setDraft(String(value))}
          onChange={(event) => setDraft(event.target.value)}
          onPressEnter={() => {
            setDraft(null);
            designer.executeCommand(name, name, Number(draft ?? value));
          }}
          onKeyDown={(event) => { if (event.key === 'Escape') setDraft(null); }}
          onBlur={() => setDraft(null)} />
        <Button size="small" className="gc-designer-fontsize-arrow" aria-label={title}
          disabled={disabled} onClick={() => designer.executeCommand(name, name, Number(value))}>▾</Button>
      </Space.Compact>
    </Tooltip>
  );
};
