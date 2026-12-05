import { Flex, Tabs, Typography } from 'antd';
import { type FC, useState } from 'react';
import { SUBTOTAL_ITEMS } from '../pivot-designer.ts';
import { T } from '../dialogs/t.ts';
import { DesignerContext } from '../store.ts';
import { PivotDialogHeader } from './field-header.tsx';
import { PivotFieldFooter } from './field-footer.tsx';
import { PivotOptionList } from './pivot-option-list.tsx';
import { FormatCellsOverlay } from './number-format-overlay.tsx';
import { ValueAs } from './value-as.tsx';
import type { PivotBodyProps } from './types.ts';

export const ValueFieldSettingsBody: FC<PivotBodyProps> = ({
  designer,
  data,
  update,
}) => {
  const [formatOpen, setFormatOpen] = useState(false);
  const format = String(data.format ?? '');
  const summarize = (
    <Flex vertical gap="small">
      <Typography.Text>
        {T('summarizeValuesFieldBy', 'Summarize values field by')}
      </Typography.Text>
      <Typography.Text type="secondary">
        {T(
          'chooseTheTypeOfCalculationThatYouWantToUseToSummarizeDataFromTheSelectedField',
          'Choose the type of calculation that you want to use to summarize data from the selected field',
        )}
      </Typography.Text>
      <PivotOptionList
        label={T('summarizeValuesFieldBy', 'Summarize values field by')}
        options={SUBTOTAL_ITEMS.map((item) => ({
          label: T(item.labelKey, item.text),
          selected: Number(data.subtotal ?? 8) === item.value,
          onSelect: () => update('subtotal', item.value),
        }))}
      />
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
          activeKey={String(data.__tab ?? 'summarize')}
          onChange={(key) => update('__tab', key)}
          items={[
            {
              key: 'summarize',
              label: T('summarizeValuesBy', 'Summarize Values By'),
              children: summarize,
            },
            {
              key: 'values',
              label: T('showValueAs', 'Show Value As'),
              children: <ValueAs data={data} update={update} />,
            },
          ]}
        />
        <PivotFieldFooter
          label={T('numberFormat', 'Number Format')}
          onFormat={() => setFormatOpen(true)}
          onConfirm={(ok) =>
            designer.closeDialog(
              String(
                designer.dialog?.name ??
                  'pivotValueFieldSettingsDialogTemplate',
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
