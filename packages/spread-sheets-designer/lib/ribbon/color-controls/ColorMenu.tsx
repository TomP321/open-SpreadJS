import { Button } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resolveText } from '../../resolve.ts';
import {
  standardColors,
  themeColorBases,
  themeColorNames,
  themeColorTints,
  themeSwatchColor,
} from '../../color-gallery.ts';
import { ColorPaletteGroup } from './ColorPaletteGroup.tsx';
import { DesignerIcon } from '../../icons.tsx';

interface ColorMenuProps {
  command: string;
}

export const ColorMenu: FC<ColorMenuProps> = ({ command }) => {
  const designer = useDesigner();
  const text = (key: string, fallback: string): string =>
    resolveText(`\${res.ribbon.menus.${key}}`, designer.resources) || fallback;
  const handleApply = (value: unknown): void => {
    designer.executeCommand(command, command, value);
    designer.openMenu = null;
    designer.invalidate();
  };
  const handleMoreColors = (): void => {
    designer.openMenu = null;
    designer.invalidate();
    designer.showDialog(
      'tabColorDialog',
      { red: '', green: '', blue: '', current: '#FFFFFF' },
      (data: Record<string, unknown>) => {
        if (
          ['red', 'green', 'blue'].every(
            (key) => data[key] === '' || data[key] === undefined,
          )
        ) {
          handleApply(null);
          return;
        }
        const hex = ['red', 'green', 'blue']
          .map((key) =>
            Math.max(0, Math.min(255, Number(data[key]) || 0))
              .toString(16)
              .padStart(2, '0'),
          )
          .join('');
        handleApply(`#${hex}`.toUpperCase());
      },
    );
  };
  const bases = themeColorBases(designer.getWorkbook().getActiveSheet());
  const themed = themeColorTints.flatMap((tints, rowIndex) =>
    tints.map((tint, column) => ({
      label:
        rowIndex === 0
          ? themeColorNames[column]
          : `${themeColorNames[column]} ${tint}`,
      color: themeSwatchColor(bases, column, tint),
    })),
  );
  const standard = standardColors.map((color) => ({
    label: color.toUpperCase(),
    color,
  }));
  return (
    <div className="os-color-menu" onClick={(event) => event.stopPropagation()}>
      <ColorPaletteGroup
        title={text('themeColors', 'Theme Colors')}
        options={themed}
        onPick={handleApply}
        themeGrid
      />
      <ColorPaletteGroup
        title={text('standardColors', 'Standard Colors')}
        options={standard}
        onPick={handleApply}
      />
      {command !== 'focusCellColor' && (
        <Button
          type="text"
          block
          role="menuitem"
          aria-label={text('noColor', 'No Color')}
          className="os-color-action"
          onClick={() => handleApply(null)}
        >
          <span className="os-color-no-icon" />
          {text('noColor', 'No Color')}
        </Button>
      )}
      <div className="os-color-sep" />
      <Button
        type="text"
        block
        role="menuitem"
        aria-label={text('moreColors', 'More Colors...')}
        className="os-color-action"
        onClick={handleMoreColors}
      >
        <span className="os-color-more-icon">
          <DesignerIcon className="context-more-colors" size={14} />
        </span>
        {text('moreColors', 'More Colors...')}
      </Button>
    </div>
  );
};
