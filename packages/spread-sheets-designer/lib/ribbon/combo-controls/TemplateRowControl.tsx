import { Button, theme } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { openRibbonMenu } from '../../app-helpers.ts';
import type { ICommand, CommandState } from '../../types.ts';

export interface TemplateRowControlProps {
  name: string;
  command: ICommand;
  state: CommandState;
  title: string;
  text: string;
  disabled: boolean;
}

export const TemplateRowControl: FC<TemplateRowControlProps> = ({
  name,
  state,
  title,
  disabled,
}) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  let parent = name;
  if (name === 'marginSelector') parent = 'margins';
  else if (name === 'paperKindSelector') parent = 'paperSize';
  return (
    <Tooltip title={title} placement="bottom" zIndex={10001}>
      <Button
        size="small"
        data-command={`ribbon.${name}`}
        aria-label={title}
        aria-haspopup="true"
        aria-expanded={designer.openMenu?.command === parent}
        disabled={disabled}
        style={{ minWidth: token.controlHeight * 2, flexShrink: 0 }}
        onClick={(event) => {
          event.stopPropagation();
          openRibbonMenu(
            designer,
            parent,
            event.currentTarget.getBoundingClientRect(),
            event.currentTarget,
          );
        }}
      >
        {state.text || ''} ▾
      </Button>
    </Tooltip>
  );
};
