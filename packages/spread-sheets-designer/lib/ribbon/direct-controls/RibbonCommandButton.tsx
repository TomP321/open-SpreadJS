import { Button, Flex, Tooltip, Typography, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { ICommand } from '../../types.ts';
import { DesignerIcon } from '../../icons.tsx';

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
  name, command, title, text, disabled, big, checked,
}) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const icon = <DesignerIcon className={command.iconClass} size={big ? token.controlHeightSM : token.fontSizeLG} />;
  const toggle = checked !== undefined;
  const handleClick = (): void => {
    if (disabled) return;
    if (toggle) designer.executeCommand(name, name, !checked);
    else designer.executeCommand(name, name);
    designer.invalidate();
  };
  const className = [
    toggle && 'gc-designer-ribbon-check-box',
    name === 'commandPaletteButton' && 'gc-command-palette-trigger-button',
  ].filter(Boolean).join(' ');
  return (
    <Tooltip title={title} placement="bottom" trigger={['hover', 'focus']} zIndex={10001}>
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
        icon={big ? undefined : icon}
        style={{
          fontSize: token.fontSizeSM,
          fontFamily: token.fontFamily,
          height: big ? token.controlHeight * 2.5 : undefined,
          maxWidth: big ? command.maxWidth ?? token.controlHeight * 2.5 : undefined,
          minWidth: !big ? command.maxWidth : undefined,
          paddingInline: token.paddingXXS,
          flexShrink: 0,
        }}
        onClick={handleClick}
      >
        {big ? (
          <Flex vertical align="center" gap={token.paddingXXS}>
            {icon}
            <Typography.Text style={{
              fontSize: token.fontSizeSM, whiteSpace: 'normal', overflowWrap: 'anywhere',
              textAlign: 'center', lineHeight: token.lineHeightSM, overflow: 'hidden',
              display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2,
            }}>
              {text}
            </Typography.Text>
          </Flex>
        ) : text || undefined}
      </Button>
    </Tooltip>
  );
};
