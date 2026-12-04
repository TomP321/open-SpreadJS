import { Checkbox, Tooltip, theme } from 'antd';
import type { FC } from 'react';
import { isBig } from '../../app-helpers.ts';
import { useDesigner } from '../../store.ts';
import type { CommandState, ICommand } from '../../types.ts';
import { RibbonCommandButton } from './RibbonCommandButton.tsx';

export interface CheckBoxControlProps {
  name: string;
  command: ICommand;
  state: CommandState;
  title: string;
  text: string;
  disabled: boolean;
}

export const CheckBoxControl: FC<CheckBoxControlProps> = ({ name, command, state, title, text, disabled }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const big = isBig(designer, command);
  const withText = !!text && (name === 'wrapText' || big || command.type === 'checkbox');
  if (command.iconClass) {
    return <RibbonCommandButton name={name} command={command} title={title} text={withText ? text : undefined} disabled={disabled} big={big} checked={!!state.checked} />;
  }
  return (
    <Tooltip title={title} placement="bottom" trigger={['hover', 'focus']} zIndex={10001}>
      <Checkbox
        className="gc-designer-ribbon-check-box"
        aria-label={title}
        aria-disabled={disabled || undefined}
        data-command={`ribbon.${name}`}
        data-buttontype="checkbox"
        checked={!!state.checked}
        disabled={disabled}
        style={{ fontSize: token.fontSizeSM, minWidth: command.maxWidth }}
        onChange={(event) => {
          designer.executeCommand(name, name, event.target.checked);
          designer.invalidate();
        }}
      >
        {withText && text}
      </Checkbox>
    </Tooltip>
  );
};
