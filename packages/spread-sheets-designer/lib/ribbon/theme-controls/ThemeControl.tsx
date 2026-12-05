import { Button, Flex, Tooltip, Typography, theme } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';
import { DesignerIcon } from '../../icons.tsx';
import { RIBBON_ICON, RIBBON_ICON_LARGE } from '../shell/icon-sizes.ts';

export interface ThemeControlProps {
  name: string;
  title: string;
}

export const ThemeControl: FC<ThemeControlProps> = ({ name, title }) => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const large = name === 'ThemeSetting';
  const colors = name === 'ThemeColors';
  let label = resource(designer, '${res.ribbon.commands.ThemeFontsText}') || 'Fonts';
  let icon = 'ribbon-button-themefonts';
  if (large) {
    label = resource(designer, '${res.ribbon.commands.ThemeSetting}') || title || 'Themes';
    icon = 'ribbon-thumbnail-themes';
  } else if (colors) {
    label = resource(designer, '${res.ribbon.commands.ThemeColorsText}') || 'Colors';
    icon = 'ribbon-button-themecolors';
  }
  const expanded = designer.openMenu?.command === name;
  return (
    <Tooltip title={title} placement="bottom" zIndex={10001}>
      <Flex role="combobox" aria-label={title} aria-expanded={expanded} tabIndex={-1}
        data-command={`ribbon.${name}`} style={{ flexShrink: 0 }}>
        <Button type="text" size="small" aria-label={title} aria-haspopup="menu" aria-expanded={expanded}
          style={{ height: large ? token.controlHeight * 2.5 : undefined, paddingInline: token.paddingXXS }}
          onClick={() => {
            if (large) designer.openThemeMenu(name);
            else designer.executeCommand(name);
          }}>
          <Flex vertical={large} align="center" gap={token.paddingXXS}>
            <DesignerIcon className={icon} size={large ? RIBBON_ICON_LARGE : RIBBON_ICON} />
            <Typography.Text style={{ fontSize: token.fontSizeSM }}>{label}</Typography.Text>
            <span aria-hidden="true">▾</span>
          </Flex>
        </Button>
      </Flex>
    </Tooltip>
  );
};
