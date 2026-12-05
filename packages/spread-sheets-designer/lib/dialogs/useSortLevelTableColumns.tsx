import { Flex, type TableColumnsType } from 'antd';
import type { SortLevel } from '../data-engine.ts';
import type { CustomOption } from './custom-widgets.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import { T } from './t.ts';

export interface SortLevelColumnProps {
  columnOptions: CustomOption[];
  sortOption: (text: string) => CustomOption;
  colorOptions: (level: SortLevel) => CustomOption[];
  onLevelChange: (index: number, patch: Partial<SortLevel>) => void;
}

interface IndexedSortLevel extends SortLevel {
  index: number;
}

function sortOnValue(value: unknown): SortLevel['sortOn'] {
  if (value === 'Cell Color' || value === 'Font Color') return value;
  return 'Values';
}

export function useSortLevelTableColumns({
  columnOptions,
  sortOption,
  colorOptions,
  onLevelChange,
}: SortLevelColumnProps): TableColumnsType<IndexedSortLevel> {
  return [
    {
      title: T('sortBy', 'SortBy'),
      key: 'column',
      width: 281,
      render: (_, level) => (
        <Flex align="center" gap="small">
          <span>
            {level.index === 0
              ? T('sortByLabel', 'Sort by')
              : T('thenBy', 'Then by')}
          </span>
          <DialogCombo
            style={{ flex: 1, minWidth: 0 }}
            ariaLabel={T('sortByLabel', 'Sort by')}
            value={level.column}
            options={columnOptions}
            onChange={(value) =>
              onLevelChange(level.index, { column: Number(value) })
            }
          />
        </Flex>
      ),
    },
    {
      title: T('sortOn', 'SortOn'),
      key: 'sortOn',
      width: 231,
      render: (_, level) => (
        <DialogCombo
          ariaLabel="SortOn"
          value={level.sortOn}
          options={['Values', 'Cell Color', 'Font Color'].map(sortOption)}
          onChange={(value) =>
            onLevelChange(level.index, {
              sortOn: sortOnValue(value),
              order: value === 'Values' ? 'A to Z' : 'On Top',
              color: '',
            })
          }
        />
      ),
    },
    {
      title: T('sortOrder', 'SortOrder'),
      key: 'order',
      width: 231,
      render: (_, level) => (
        <Flex gap="small">
          {level.sortOn !== 'Values' && (
            <DialogCombo
              style={{ flex: 1, minWidth: 0 }}
              ariaLabel="Color"
              value={level.color}
              options={colorOptions(level)}
              onChange={(color) =>
                onLevelChange(level.index, { color: String(color) })
              }
            />
          )}
          <DialogCombo
            style={{ flex: 1, minWidth: 0 }}
            ariaLabel="SortOrder"
            value={level.order}
            options={(level.sortOn === 'Values'
              ? ['A to Z', 'Z to A']
              : ['On Top', 'On Bottom']
            ).map(sortOption)}
            onChange={(order) =>
              onLevelChange(level.index, { order: String(order) })
            }
          />
        </Flex>
      ),
    },
    // The reference reserves a 16 px strip for its scroll bar at the right end of the header and of every row.
    {
      title: '',
      key: 'placeholder',
      width: 16,
      className: 'gc-custom-sort-placeholder',
      render: () => null,
    },
  ];
}
