import type { ContextItem, ContextSubItem } from './context-menu-items.ts';
import type { DesignerApi, ContextMenuState } from './designer-api.ts';
import { resolveText } from './resolve.ts';
import {
  tabThemeBases,
  tabThemeNames,
  tabThemeTints,
  tabSwatchColor,
} from './ribbon/colors.ts';

export interface ContextMenuChoice extends ContextSubItem {
  color?: string;
  group?: string;
}

const cm = (key: string): string => `\${res.contextMenu.${key}}`;
const standardColors = [
  '#C00000',
  '#FF0000',
  '#FFC000',
  '#FFFF00',
  '#92D050',
  '#00B050',
  '#00B0F0',
  '#0070C0',
  '#002060',
  '#7030A0',
];

function tabColorChoices(
  d: DesignerApi,
  menu: ContextMenuState,
): ContextMenuChoice[] {
  const wb = d.getWorkbook();
  const target = wb.sheets[menu.tabIndex ?? -1] ?? wb.getActiveSheet();
  const bases = tabThemeBases(target);
  const text = (key: string, fallback: string): string =>
    resolveText(cm(key), d.resources) || fallback;
  // Store the theme NAME (or literal standard color), not the displayed RGB swatch.
  const setColor = (color: string): void => {
    d.runUndoable('setSheetTabColor', { sheetName: target.name(), color });
  };
  const choices: ContextMenuChoice[] = tabThemeTints.flatMap((row) =>
    row.map((tint, index) => {
      const label = tint
        ? `${tabThemeNames[index]} ${tint}`
        : tabThemeNames[index];
      return {
        label,
        group: text('themeColors', 'Theme Colors'),
        color: tabSwatchColor(bases, index, tint),
        action: () => setColor(label),
      };
    }),
  );
  choices.push(
    ...standardColors.map((color) => ({
      label: color,
      group: text('standardColors', 'Standard Colors'),
      color,
      action: () => setColor(color),
    })),
  );
  choices.push(
    {
      label: text('noColor', 'No Color'),
      id: 'noColor',
      icon: 'context-no-color',
      action: () => setColor(''),
    },
    {
      label: text('moreColors', 'More Colors...'),
      id: 'moreColors',
      icon: 'context-more-colors',
      action: () => {
        d.showDialog(
          'tabColorDialog',
          {
            red: '',
            green: '',
            blue: '',
            current: target.options.sheetTabColor || '#FFFFFF',
          },
          (data) => {
            const hex = ['red', 'green', 'blue']
              .map((key) =>
                Math.max(0, Math.min(255, Number(data[key]) || 0))
                  .toString(16)
                  .padStart(2, '0'),
              )
              .join('');
            if (['red', 'green', 'blue'].every((key) => data[key] === ''))
              setColor('');
            else setColor(`#${data.pickerSelected ? hex : hex.toUpperCase()}`);
            d.invalidate();
          },
        );
      },
    },
  );
  return choices;
}

/** UI-only flyout choices: the public menuData identities remain on their parent rows. */
export function contextChoices(
  d: DesignerApi,
  menu: ContextMenuState,
  item: ContextItem,
): ContextMenuChoice[] | undefined {
  if (menu.kind === 'tab' && item.id === 'tabColor')
    return tabColorChoices(d, menu);
  if (menu.kind === 'tab' && item.id === 'tabPosition') {
    const positions: readonly { label: string; value: 0 | 1 | 2 | 3 }[] = [
      { label: 'Left', value: 2 },
      { label: 'Right', value: 3 },
      { label: 'Bottom', value: 0 },
      { label: 'Top', value: 1 },
    ];
    return positions.map(({ label, value }) => ({
      label,
      action: () => {
        d.getWorkbook().options.tabStripPosition = value;
      },
    }));
  }
  return item.submenu;
}
