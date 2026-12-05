import type { Worksheet } from '../worksheet.ts';
import type { RowFilterBase } from './filters.ts';
import { Range } from '../primitives.ts';
import { Condition } from './conditions.ts';
import { CF, ftext } from './filter-menu-conditions.ts';
import type { filterMenuControls } from './filter-menu-controls.ts';

export function addFilterColorCommands(
  sheet: Worksheet,
  filter: RowFilterBase,
  range: Range,
  column: number,
  title: string,
  close: () => void,
  apply: (conditions: Condition[]) => void,
  visible: Record<string, boolean>,
  { row, submenu }: ReturnType<typeof filterMenuControls>,
): void {
  if (visible.sortByValue !== false) {
    row(ftext('sortAscending', 'Sort Ascending'), 'asc', () => {
      filter.sortColumn(range.col + column, true);
      close();
    });
    row(ftext('sortDescending', 'Sort Descending'), 'desc', () => {
      filter.sortColumn(range.col + column, false);
      close();
    });
  }
  const colors = new Map<string, 'backColor' | 'foreColor'>();
  // Literal keys select the two color fields of Style.
  for (
    let rowIndex = range.row;
    rowIndex < range.row + range.rowCount;
    rowIndex++
  ) {
    const style = sheet.getStyle(rowIndex, range.col + column);
    for (const key of ['backColor', 'foreColor'] as const)
      if (style && typeof style[key] === 'string')
        colors.set(String(style[key]), key);
  }
  // The literal key union also discriminates the available color commands.
  const colorItems = (sort: boolean) =>
    (['backColor', 'foreColor'] as const).flatMap((key) => {
      const entries = [...colors].filter(([, type]) => type === key);
      if (!entries.length) return [];
      let heading: string;
      if (sort)
        heading =
          key === 'backColor'
            ? ftext('sortByCellColor', 'Sort By Cell Color')
            : ftext('sortByFontColor', 'Sort By Font Color');
      else
        heading =
          key === 'backColor'
            ? ftext('filterByCellColor', 'Filter By Cell Color')
            : ftext('filterByFontColor', 'Filter By Font Color');
      const action = (color: string) => () => {
        if (sort) {
          sheet.sortRange(
            range.row,
            range.col,
            range.rowCount,
            range.colCount,
            true,
            [
              {
                index: range.col + column,
                ascending: true,
                [key === 'backColor' ? 'backColor' : 'fontColor']: color,
              },
            ],
          );
          close();
        } else
          apply([
            new Condition(CF.ConditionType.colorCondition, {
              expected: color,
              compareType: key === 'backColor' ? 0 : 1,
            }),
          ]);
      };
      return [
        ...entries.map(([color]) => ({
          label: '',
          color,
          heading,
          action: action(color),
        })),
        {
          label:
            key === 'backColor'
              ? ftext('noFill', 'No Fill')
              : ftext('automatic', 'Automatic'),
          color: '',
          heading,
          action: action(key === 'backColor' ? '' : '#000000'),
        },
      ];
    });
  if (visible.sortByColor !== false)
    submenu(
      row(
        ftext('sortByColor', 'Sort By Color'),
        undefined,
        undefined,
        !colors.size,
      ),
      colorItems(true),
    );
  row(
    ftext('clearFilterFrom', 'Clear Filter From "{0}"', title),
    'clearFilter',
    () => {
      filter.unfilter(column);
      close();
    },
    !filter.isFiltered(column),
  );
  if (visible.filterByColor !== false)
    submenu(
      row(
        ftext('filterByColor', 'Filter By Color'),
        undefined,
        undefined,
        !colors.size,
      ),
      colorItems(false),
    );
}
