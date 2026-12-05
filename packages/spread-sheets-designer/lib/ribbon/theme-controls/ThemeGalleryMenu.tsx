import { Flex, theme } from 'antd';
import type { FC } from 'react';
import type { GC } from '@mescius/spread-sheets';
import { resource } from '../../app-helpers.ts';
import { useDesigner } from '../../store.ts';
import { ThemePreviewTile } from './ThemePreviewTile.tsx';

export interface ThemeGalleryMenuProps {
  command: string;
}

export const ThemeGalleryMenu: FC<ThemeGalleryMenuProps> = ({ command }) => {
  const designer = useDesigner();
  const sheets = designer.gc.Spread.Sheets;
  const { token } = theme.useToken();
  const handlePick = (name: string): void => {
    designer.openMenu = null;
    if (command === 'ThemeSetting') designer.applyWorkbookTheme(name);
    else if (command === 'ThemeColors') designer.applyThemeColors(name);
    else designer.applyThemeFonts(name);
    designer.invalidate();
  };
  if (command === 'ThemeSetting') {
    // The public statics are typed as classes, but their enumerable values are theme instances;
    // the display-name index signature is absent from the API type.
    const themes = sheets.Themes as unknown as Record<
      string,
      GC.Spread.Sheets.Theme
    >;
    return (
      <Flex
        vertical
        role="menu"
        aria-label={
          resource(designer, '${res.ribbon.commands.ThemeSetting}') || 'Themes'
        }
        gap={token.paddingXXS}
      >
        {Object.entries(themes).map(([name, workbookTheme]) => (
          <ThemePreviewTile
            key={name}
            name={name}
            colors={workbookTheme.colors()}
            font={workbookTheme.font()}
            onPick={handlePick}
          />
        ))}
      </Flex>
    );
  }
  if (command === 'ThemeColors') {
    // The class type omits the display-name index signature for enumerable ColorScheme instances.
    const colors = sheets.ThemeColors as unknown as Record<
      string,
      GC.Spread.Sheets.ColorScheme
    >;
    return (
      <Flex
        vertical
        role="menu"
        aria-label={
          resource(designer, '${res.ribbon.commands.ThemeColors}') ||
          'Theme Colors'
        }
        gap={token.paddingXXS}
      >
        {Object.entries(colors).map(([name, scheme]) => (
          <ThemePreviewTile
            key={name}
            name={name}
            colors={scheme}
            onPick={handlePick}
          />
        ))}
      </Flex>
    );
  }
  // The class type omits the display-name index signature for enumerable ThemeFont instances.
  const fonts = sheets.ThemeFonts as unknown as Record<
    string,
    GC.Spread.Sheets.ThemeFont
  >;
  return (
    <Flex
      vertical
      role="menu"
      aria-label={
        resource(designer, '${res.ribbon.commands.ThemeFonts}') || 'Theme Fonts'
      }
      gap={token.paddingXXS}
    >
      {Object.entries(fonts).map(([name, font]) => (
        <ThemePreviewTile
          key={name}
          name={name}
          font={font}
          onPick={handlePick}
        />
      ))}
    </Flex>
  );
};
