import { type FC, useMemo } from 'react';
import type { BodyProps } from './data-dialog-props.ts';
import { type Bounds, columnLabels } from '../data-engine.ts';
import { theme, Flex, Typography, Checkbox } from 'antd';
import { T } from './t.ts';
import { DialogCombo } from './DialogCombo.tsx';
import { uiKey } from '../resolve.ts';

export const SubtotalDialogBody: FC<BodyProps> = ({
  designer,
  data,
  update,
}) => {
  const sheet = designer.getWorkbook().getActiveSheet();
  // DialogData stores the Bounds seeded by the selection builder under a dynamic key.
  const region = data.region as Bounds;
  const labels = useMemo(
    () => columnLabels(sheet, region, true),
    [sheet, region],
  );
  const groupColumn = Number(data.groupColumn ?? 0);
  const { token } = theme.useToken();
  // The dialog builder and checkbox updates maintain this array in DialogData.
  const checked = data.checked as boolean[];
  return (
    <Flex
      vertical
      gap="small"
      className="gc-subtotal-dialog"
      data-testid="subtotal-dialog"
    >
      <Typography.Text>
        {T('atEachChangeIn', 'At each change in:')}
      </Typography.Text>
      <DialogCombo
        className="gc-subtotal-group"
        ariaLabel="At each change in:"
        value={groupColumn}
        options={labels.map((label, index) => ({ text: label, value: index }))}
        onChange={(value) => {
          const index = Number(value);
          update('groupColumn', index);
          update(
            'checked',
            labels.map((_, position) => position !== index),
          );
        }}
      />
      <Typography.Text>{T('useFunction', 'Use function:')}</Typography.Text>
      {/* TASK 122: subtotal function names follow the language package (dialogs.sum/count/...); the raw token is the data value. */}
      <DialogCombo
        className="gc-subtotal-function"
        ariaLabel="Use function:"
        value={data.fn ?? 'Sum'}
        options={['Sum', 'Count', 'Average', 'Max', 'Min', 'Product'].map(
          (text) => ({ text: T(uiKey(text), text), value: text }),
        )}
        onChange={(value) => update('fn', String(value))}
      />
      <Typography.Text>
        {T('addSubtotalTo', 'Add subtotal to:')}
      </Typography.Text>
      <Flex
        vertical
        className="gc-subtotal-columns"
        style={{ maxHeight: token.controlHeight * 4, overflowY: 'auto' }}
      >
        {labels.map((label, index) => (
          <Checkbox
            className="gc-template-checkbox"
            key={index}
            checked={!!checked[index]}
            onChange={(event) =>
              update(
                'checked',
                checked.map((value, position) =>
                  position === index ? event.target.checked : value,
                ),
              )
            }
          >
            {label}
          </Checkbox>
        ))}
      </Flex>
      <Checkbox
        className="gc-template-checkbox"
        checked={data.replace !== false}
        onChange={(event) => update('replace', event.target.checked)}
      >
        {T('replaceCurrentSubtotals', 'Replace current subtotals')}
      </Checkbox>
      <Checkbox
        className="gc-template-checkbox"
        checked={!!data.pageBreak}
        onChange={(event) => update('pageBreak', event.target.checked)}
      >
        {T('pageBreakBetweenGroups', 'Page break between groups')}
      </Checkbox>
      <Checkbox
        className="gc-template-checkbox"
        checked={data.summaryBelow !== false}
        onChange={(event) => update('summaryBelow', event.target.checked)}
      >
        {T('summaryBelowData', 'Summary below data')}
      </Checkbox>
    </Flex>
  );
};
