import { Button } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { ICommand } from '../../types.ts';
import { DesignerIcon } from '../../icons.tsx';
import { RIBBON_ICON, RIBBON_ICON_LARGE } from '../shell/icon-sizes.ts';
import { ribbonCaption } from './caption-lines.ts';

export interface RibbonCommandButtonProps {
  name: string;
  command: ICommand;
  title: string;
  text?: string;
  disabled?: boolean;
  big?: boolean;
  checked?: boolean;
}

/** Direct commands share the same dispatch path, including icon-style toggles. */
export const RibbonCommandButton: FC<RibbonCommandButtonProps> = ({
  name,
  command,
  title,
  text,
  disabled,
  big,
  checked,
}) => {
  const designer = useDesigner();
  const icon = (
    <DesignerIcon
      className={command.iconClass}
      size={big ? RIBBON_ICON_LARGE : RIBBON_ICON}
    />
  );
  const toggle = checked !== undefined;
  const handleClick = (): void => {
    if (disabled) return;
    if (toggle) designer.executeCommand(name, name, !checked);
    else designer.executeCommand(name, name);
    designer.invalidate();
  };
  const className = [
    'gc-designer-ribbon-button',
    big && 'gc-designer-ribbon-big-command',
    disabled && 'gc-designer-ribbon-button-disable',
    toggle && 'gc-designer-ribbon-check-box',
    !big && !toggle && text && 'gc-designer-ribbon-button-text',
    name === 'commandPaletteButton' && 'gc-command-palette-trigger-button',
    /^shapeStyle[1-7]$/.test(name) && 'gc-shape-style-tile',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <Tooltip
      title={title}
      placement="bottom"
      trigger={['hover', 'focus']}
      zIndex={10001}
    >
      <Button
        className={className || undefined}
        role={toggle ? 'checkbox' : undefined}
        aria-label={title}
        aria-checked={checked}
        aria-disabled={disabled || undefined}
        data-command={`ribbon.${name}`}
        data-buttontype={toggle ? 'checkbox' : undefined}
        disabled={disabled}
        color="default"
        variant={checked ? 'filled' : 'text'}
        size="small"
        icon={icon}
        style={{
          maxWidth: big ? command.maxWidth : undefined,
          minWidth: !big ? command.maxWidth : undefined,
        }}
        onClick={handleClick}
      >
        {big ? (
          <span className="gc-designer-ribbon-text">
            {ribbonCaption(name, text)}
          </span>
        ) : text ? (
          <span className="gc-designer-ribbon-text gc-designer-ribbon-check-box-item-text">
            {text}
          </span>
        ) : undefined}
      </Button>
    </Tooltip>
  );
};
