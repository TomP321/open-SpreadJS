import { Button, theme } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { commandOf, commandTitle } from '../../app-helpers.ts';
import { useDesigner } from '../../store.ts';
import { DesignerIcon } from '../../icons.tsx';

export interface ShapeStyleTileControlProps {
  name: string;
}

export const ShapeStyleTileControl: FC<ShapeStyleTileControlProps> = ({
  name,
}) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const command = commandOf(designer, name);
  if (!command) return null;
  const state = designer.getCommandState(name);
  const title = commandTitle(designer, command, name);
  const disabled = state.enabled === false;
  return (
    <Tooltip title={title} trigger={['hover', 'focus']} zIndex={10001}>
      <Button
        aria-label={title}
        aria-disabled={disabled || undefined}
        data-command={`ribbon.${name}`}
        disabled={disabled}
        type="text"
        style={{
          padding: token.paddingXXS,
          height: 'auto',
          fontFamily: token.fontFamily,
        }}
        onClick={(event) => {
          event.stopPropagation();
          if (disabled) return;
          designer.executeCommand(name, name);
          designer.invalidate();
        }}
        icon={<DesignerIcon className={command.iconClass} size={42} />}
      />
    </Tooltip>
  );
};
