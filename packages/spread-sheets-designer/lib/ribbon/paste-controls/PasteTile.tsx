import { Button } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { commandOf, commandTitle } from '../../app-helpers.ts';
import { useDesigner } from '../../store.ts';
import { DesignerIcon } from '../../icons.tsx';
import { RIBBON_ICON_LARGE } from '../shell/icon-sizes.ts';

interface PasteTileProps {
  name: string;
}

export const PasteTile: FC<PasteTileProps> = ({ name }) => {
  const designer = useDesigner();
  const command = commandOf(designer, name);
  if (!command) return null;
  const state = designer.getCommandState(name);
  if (state.visible === false) return null;
  const disabled = state.enabled === false;
  const title = commandTitle(designer, command, name);
  return (
    <Tooltip title={title} trigger={['hover', 'focus']} zIndex={10001}>
      <Button
        type="text"
        role="menuitem"
        className="os-paste-tile gc-designer-paste-tile"
        aria-label={title}
        title={title}
        data-command={`menu.${name}`}
        disabled={disabled}
        icon={
          command.iconClass ? (
            <DesignerIcon
              className={command.iconClass}
              size={RIBBON_ICON_LARGE}
            />
          ) : undefined
        }
        onClick={(event) => {
          event.stopPropagation();
          if (disabled) return;
          designer.executeCommand(name, name);
          designer.openMenu = null;
          designer.invalidate();
        }}
      />
    </Tooltip>
  );
};
