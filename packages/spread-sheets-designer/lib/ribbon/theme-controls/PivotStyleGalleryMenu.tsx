import { Button, Divider, Flex, Typography, theme } from 'antd';
import { useState, type FC, type MouseEvent } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';
import { pivotTableThemes, themeColors } from '../../core-internals.ts';
import {
  customPivotThemeTiles,
  TablePreview,
} from '../../dialogs/TableStyleDialogs.tsx';
import { PivotStyleThumb } from './PivotStyleThumb.tsx';
import { PivotStyleTile } from './PivotStyleTile.tsx';
import {
  PivotTileContextMenu,
  type PivotTileContext,
} from './PivotTileContextMenu.tsx';

const sections = ['Light', 'Medium', 'Dark'];

/** Workbook pivot styles: built-in and custom previews, plus style actions. */
export const PivotStyleGalleryMenu: FC = () => {
  const designer = useDesigner();
  const { token } = theme.useToken();
  const pivot = designer.activePivot();
  const current = pivot?.getThemeName?.() ?? '';
  const holder = pivotTableThemes(designer.gc);
  let scheme: { getColor(name: string): string } | null = null;
  try {
    scheme = themeColors(designer.getWorkbook().getActiveSheet());
  } catch {
    scheme = null;
  }
  const keys = Object.keys(holder).filter((key) => {
    const value = holder[key];
    return (
      value && typeof value === 'object' && typeof value.name === 'function'
    );
  });
  const customs = customPivotThemeTiles(designer);
  const [tileMenu, setTileMenu] = useState<PivotTileContext | null>(null);
  const handlePick = (value: string): void => {
    designer.openMenu = null;
    if (!pivot) return;
    designer.executeSpecial('pivotTableStyle', value);
    designer.invalidate();
  };
  const handleContext = (
    name: string,
    builtIn: boolean,
    event: MouseEvent,
  ): void => {
    event.preventDefault();
    event.stopPropagation();
    setTileMenu({ name, builtIn, x: event.clientX, y: event.clientY });
  };
  const handleCommand = (command: string): void => {
    designer.openMenu = null;
    designer.executeSpecial(command, null);
    designer.invalidate();
  };
  return (
    <Flex
      vertical
      className="gc-pivot-style-gallery"
      role="menu"
      aria-label={
        resource(
          designer,
          '${res.ribbon.commands.pivotTableStyleListContent}',
        ) || 'PivotTable Styles'
      }
      gap={token.paddingXXS}
    >
      {customs.length > 0 && (
        <>
          <Typography.Text strong>
            {resource(designer, '${res.dialogs.custom}') || 'Custom'}
          </Typography.Text>
          <Flex wrap="wrap" gap={token.paddingXXS}>
            {customs.map((item) => (
              <PivotStyleTile
                key={item.name}
                value={item.name}
                display={item.name}
                builtIn={false}
                selected={
                  item.name.toLowerCase() === String(current).toLowerCase()
                }
                onPick={handlePick}
                onContext={handleContext}
              >
                <TablePreview
                  theme={{ ...item.theme }}
                  width={61}
                  height={49}
                />
              </PivotStyleTile>
            ))}
          </Flex>
        </>
      )}
      {sections.map((section) => (
        <Flex
          key={section}
          vertical
          gap={token.paddingXXS}
          className="gc-pivot-style-section"
        >
          <Typography.Text strong className="gc-pivot-style-heading">
            {resource(
              designer,
              `\${res.ribbon.menus.${section.toLowerCase()}}`,
            ) || section}
          </Typography.Text>
          <Flex
            wrap="wrap"
            gap={token.paddingXXS}
            className="gc-pivot-style-grid"
          >
            {keys
              .filter((key) => key.startsWith(section.toLowerCase()))
              .map((key) => (
                <PivotStyleTile
                  key={key}
                  value={key}
                  builtIn
                  selected={
                    (key === 'light0'
                      ? 'None'
                      : holder[key]!.name()
                    ).toLowerCase() === String(current).toLowerCase()
                  }
                  display={
                    key === 'light0'
                      ? resource(designer, '${res.settings.none}') || 'None'
                      : holder[key]!.name()
                  }
                  onPick={handlePick}
                  onContext={handleContext}
                >
                  <PivotStyleThumb
                    json={holder[key]!.toJSON()}
                    scheme={scheme}
                  />
                </PivotStyleTile>
              ))}
          </Flex>
        </Flex>
      ))}
      <Divider style={{ margin: 0 }} />
      <Button
        type="text"
        role="menuitem"
        onClick={() => handleCommand('newPivotTableStyle')}
      >
        {resource(designer, '${res.ribbon.commands.newPivotTableStyleText}') ||
          'New Pivot Table Style...'}
      </Button>
      <Button
        type="text"
        role="menuitem"
        onClick={() => handleCommand('clearPivotTableStyle')}
      >
        {resource(designer, '${res.ribbon.commands.clearPivotTableStyle}') ||
          'Clear'}
      </Button>
      {tileMenu && (
        <PivotTileContextMenu
          target={tileMenu}
          onPick={handlePick}
          onClose={() => setTileMenu(null)}
        />
      )}
    </Flex>
  );
};
