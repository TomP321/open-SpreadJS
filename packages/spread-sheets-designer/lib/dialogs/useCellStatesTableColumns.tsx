import type { TableColumnsType } from 'antd';
import {
  cellStateTypeLabel,
  rangeText,
  type CellStateRow,
} from './cell-state-model.ts';
import { cellStateSwatchCss } from './cell-state-swatch.ts';
import { uiKey } from '../resolve.ts';
import { T } from './t.ts';

interface IndexedCellStateRow extends CellStateRow {
  index: number;
}

export const useCellStatesTableColumns =
  (): TableColumnsType<IndexedCellStateRow> => [
    {
      title: T('range', 'Range'),
      key: 'range',
      render: (_, row) => rangeText(row),
    },
    {
      title: T('style', 'Style'),
      key: 'style',
      render: (_, row) => (
        <span
          className="gc-cell-states-swatch"
          style={cellStateSwatchCss(row.style)}
        >
          {T('aaBbCcYyZz', 'AaBbCcYyZz')}
        </span>
      ),
    },
    {
      title: T('state', 'State'),
      key: 'state',
      render: (_, row) =>
        T(
          uiKey(cellStateTypeLabel(row.state)),
          cellStateTypeLabel(row.state),
        ) || cellStateTypeLabel(row.state),
    },
  ];
