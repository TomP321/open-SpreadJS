import { Button, Input } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import { useState, type FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { CommandState } from '../../types.ts';
import { DropdownTriangle } from '../shell/DropdownTriangle.tsx';

export interface SpinnerControlProps {
  name: string;
  state: CommandState;
  title: string;
}

export const SpinnerControl: FC<SpinnerControlProps> = ({
  name,
  state,
  title,
}) => {
  const designer = useDesigner();
  const display = `${state.value ?? 100}${name === 'fitPageScale' ? '%' : ''}`;
  const [draft, setDraft] = useState({ source: display, text: display });
  // Keep arbitrary incoming workbook text (including invalid scale payloads) visible.
  if (draft.source !== display) setDraft({ source: display, text: display });
  const value = draft.source === display ? draft.text : display;
  const disabled = state.enabled === false || state.uiDisabled === true;
  const handleCommit = (next = value): void => {
    if (disabled) return;
    const parsed = Number.parseFloat(next);
    if (Number.isFinite(parsed)) {
      designer.executeCommand(name, name, Math.max(10, Math.min(400, parsed)));
    } else {
      setDraft({ source: display, text: display });
    }
  };
  return (
    <Tooltip title={title} placement="bottom" zIndex={10001}>
      <div
        role="group"
        data-command={`ribbon.${name}`}
        aria-label={title}
        className="gc-designer-ribbon-spinner"
      >
        <Input
          size="small"
          variant="borderless"
          aria-label={title}
          role="spinbutton"
          aria-valuemin={10}
          aria-valuemax={400}
          aria-valuenow={
            Number.isFinite(Number.parseFloat(value))
              ? Number.parseFloat(value)
              : undefined
          }
          value={value}
          disabled={disabled}
          onChange={(event) =>
            setDraft({ source: display, text: event.target.value })
          }
          onPressEnter={() => handleCommit()}
          onBlur={() => handleCommit()}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
            event.preventDefault();
            handleCommit(
              String(
                Number.parseFloat(value) + (event.key === 'ArrowUp' ? 1 : -1),
              ),
            );
          }}
        />
        <span className="gc-designer-ribbon-spinner-buttons gc-designer-spinner-arrows">
          <Button
            size="small"
            type="text"
            aria-label={`Increase ${title}`}
            disabled={disabled}
            className="gc-designer-ribbon-spinner-up"
            onClick={() => handleCommit(String(Number.parseFloat(value) + 1))}
          >
            <DropdownTriangle />
          </Button>
          <Button
            size="small"
            type="text"
            aria-label={`Decrease ${title}`}
            disabled={disabled}
            className="gc-designer-ribbon-spinner-down"
            onClick={() => handleCommit(String(Number.parseFloat(value) - 1))}
          >
            <DropdownTriangle />
          </Button>
        </span>
      </div>
    </Tooltip>
  );
};
