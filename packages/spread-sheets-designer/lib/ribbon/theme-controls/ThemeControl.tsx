import { Button } from 'antd';
import { Tooltip } from '../../native-tooltip.tsx';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';
import { DesignerIcon } from '../../icons.tsx';
import { DropdownTriangle } from '../shell/DropdownTriangle.tsx';

export interface ThemeControlProps {
  name: string;
  title: string;
}

/** Layout class plus the reference's own control class (a hook for scripts that locate the controls by it). */
const THEME_CLASSES: Record<string, string> = {
  ThemeSetting: 'gc-designer-ribbon-theme-large gc-theme-setting-icon',
  ThemeColors: 'gc-designer-ribbon-theme-small gc-theme-color-icon',
  ThemeFonts: 'gc-designer-ribbon-theme-small gc-theme-font-icon',
};
const THEME_ICON = 30;
const THEME_SMALL_ICON = 18;

export const ThemeControl: FC<ThemeControlProps> = ({ name, title }) => {
  const designer = useDesigner();
  const large = name === 'ThemeSetting';
  const colors = name === 'ThemeColors';
  let label =
    resource(designer, '${res.ribbon.commands.ThemeFontsText}') || 'Fonts';
  let icon = 'ribbon-button-themefonts';
  if (large) {
    label =
      resource(designer, '${res.ribbon.commands.ThemeSetting}') ||
      title ||
      'Themes';
    icon = 'ribbon-thumbnail-themes';
  } else if (colors) {
    label =
      resource(designer, '${res.ribbon.commands.ThemeColorsText}') || 'Colors';
    icon = 'ribbon-button-themecolors';
  }
  const expanded = designer.openMenu?.command === name;
  return (
    <Tooltip
      title={title}
      placement="bottom"
      zIndex={10001}
      open={expanded ? false : undefined}
    >
      <div
        role="combobox"
        aria-label={title}
        aria-expanded={expanded}
        tabIndex={-1}
        data-command={`ribbon.${name}`}
        className={`gc-designer-ribbon-theme ${THEME_CLASSES[name] ?? ''}`}
      >
        <Button
          type="text"
          size="small"
          aria-label={title}
          aria-haspopup="menu"
          aria-expanded={expanded}
          onClick={() => designer.openThemeMenu(name)}
        >
          <span
            className={
              large ? 'gc-theme-setting-icon-border' : 'gc-theme-sub-icon'
            }
          >
            <DesignerIcon
              className={icon}
              size={large ? THEME_ICON : THEME_SMALL_ICON}
            />
          </span>
          <span className="gc-designer-ribbon-text">{label}</span>
          <DropdownTriangle />
        </Button>
      </div>
    </Tooltip>
  );
};
