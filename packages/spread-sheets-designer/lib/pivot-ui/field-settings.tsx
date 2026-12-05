import { Checkbox, Flex, Radio, Tabs, Typography } from 'antd';
import { type FC, useState } from 'react';
import { SUBTOTAL_ITEMS } from '../pivot-designer.ts';
import { T } from '../dialogs/t.ts';
import { DesignerContext } from '../store.ts';
import { PivotDialogHeader } from './field-header.tsx';
import { PivotFieldFooter } from './field-footer.tsx';
import { PivotOptionList } from './pivot-option-list.tsx';
import { FormatCellsOverlay } from './number-format-overlay.tsx';
import type { PivotBodyProps } from './types.ts';

export const FieldSettingsBody: FC<PivotBodyProps> = ({
  designer,
  data,
  update,
}) => {
  const [formatOpen, setFormatOpen] = useState(false);
  const subtotals = String(data.subtotals ?? 'automatic');
  const format = String(data.format ?? '');
  const chosen = Array.isArray(data.customFunctions)
    ? data.customFunctions.filter(
        (item): item is string => typeof item === 'string',
      )
    : [];
  const subtotalPanel = (
    <Flex vertical gap="small">
      <Typography.Text>{T('subtotals', 'Subtotals')}</Typography.Text>
      <Radio.Group
        value={subtotals}
        onChange={(event) => update('subtotals', event.target.value)}
      >
        <Flex vertical>
          <Radio className="gc-template-radio" value="automatic">
            {T('automatic', 'Automatic')}
          </Radio>
          <Radio className="gc-template-radio" value="none">
            {T('none', 'None')}
          </Radio>
          <Radio className="gc-template-radio" value="custom">
            {T('custom', 'Custom')}
          </Radio>
        </Flex>
      </Radio.Group>
      <Typography.Text disabled={subtotals !== 'custom'}>
        {T('selectOneOrMoreFunctions', 'Select one or more functions:')}
      </Typography.Text>
      <PivotOptionList
        label={T('subtotalFunctions', 'Subtotal functions')}
        multiple
        disabled={subtotals !== 'custom'}
        options={SUBTOTAL_ITEMS.map((item) => ({
          label: T(item.labelKey, item.text),
          selected: chosen.includes(item.text),
          onSelect: () =>
            update(
              'customFunctions',
              chosen.includes(item.text)
                ? chosen.filter((name) => name !== item.text)
                : [...chosen, item.text],
            ),
        }))}
      />
    </Flex>
  );
  const layoutPanel = (
    <Flex vertical gap="small">
      <Typography.Text>{T('layout', 'Layout')}</Typography.Text>
      <Checkbox
        className="gc-template-checkbox"
        checked={!!data.showNoData}
        onChange={(event) => update('showNoData', event.target.checked)}
      >
        {T('showItemsWithNoData', 'Show items with no data')}
      </Checkbox>
      <Checkbox
        className="gc-template-checkbox"
        checked={subtotals === 'top'}
        onChange={() =>
          update('subtotals', subtotals === 'top' ? 'automatic' : 'top')
        }
      >
        {T(
          'displaySubtotalsAtTheTopOfEachGroup',
          'Display subtotals at the top of each group',
        )}
      </Checkbox>
    </Flex>
  );
  // Keep the dialog entry usable on its own while descendants consume the same Designer context.
  return (
    <DesignerContext.Provider value={designer}>
      <Flex vertical gap="small">
        <PivotDialogHeader data={data} update={update} />
        <Tabs
          size="small"
          destroyOnHidden
          activeKey={String(data.__tab ?? 'subtotals')}
          onChange={(key) => update('__tab', key)}
          items={[
            {
              key: 'subtotals',
              label: T('subtotals', 'Subtotals'),
              children: subtotalPanel,
            },
            {
              key: 'layout',
              label: T('layoutAmpPrint', 'Layout & Print'),
              children: layoutPanel,
            },
          ]}
        />
        <PivotFieldFooter
          label={T('labelFormat', 'Label Format')}
          onFormat={() => setFormatOpen(true)}
          onConfirm={(ok) =>
            designer.closeDialog(
              String(
                designer.dialog?.name ?? 'pivotFieldSettingsDialogTemplate',
              ),
              ok,
            )
          }
        />
        {formatOpen && (
          <FormatCellsOverlay
            initial={
              format
                ? { category: 'Custom', formatCode: format }
                : { category: 'General' }
            }
            onOk={(formatter) => {
              update('format', formatter === 'General' ? '' : formatter);
              setFormatOpen(false);
            }}
            onCancel={() => setFormatOpen(false)}
          />
        )}
      </Flex>
    </DesignerContext.Provider>
  );
};
