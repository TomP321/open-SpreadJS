import { Checkbox, type TableColumnsType } from 'antd';
import type { RuleRow } from './cf-rule-row.ts';
import { cellStateSwatchCss } from './CellStatesDialogs.tsx';
import { T } from './t.ts';

export const useCfManagerTableColumns = (
  onToggle: (row: RuleRow) => void,
): TableColumnsType<RuleRow> => [
  {
    title: T('ruleAppliedInOrderShown', 'Rule (applied in order shown)'),
    dataIndex: 'description',
    ellipsis: true,
  },
  {
    title: T('format3', 'Format'),
    key: 'format',
    render: (_, row) =>
      row.style ? (
        <span
          className="gc-cell-states-swatch gc-cf-format-swatch"
          style={cellStateSwatchCss(row.style)}
        >
          {T('aaBbCcYyZz', 'AaBbCcYyZz')}
        </span>
      ) : null,
  },
  {
    title: T('appliesTo', 'Applies to'),
    dataIndex: 'appliesTo',
    ellipsis: true,
  },
  {
    title: T('stopIfTrue', 'Stop If True'),
    key: 'stop',
    align: 'center',
    render: (_, row) => (
      <Checkbox
        className="gc-template-checkbox"
        aria-label={T('stopIfTrue2', 'stop if true')}
        checked={row.stopIfTrue}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        onChange={() => onToggle(row)}
      />
    ),
  },
];
