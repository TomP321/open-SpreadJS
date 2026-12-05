import { Button, Flex, Input, type GlobalToken } from 'antd';
import type { TextToColumnsData, TextColumnFormat } from '../data-engine.ts';
import type { BodyProps } from './data-dialog-props.ts';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { TemplateRadio } from './TemplateRadio.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import { PreviewGrid } from './TextColumnPreviewGrid.tsx';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';
import { selectionAddress } from './text-to-columns-selection.ts';
import { T } from './t.ts';

const DATE_TYPES = ['MDY', 'DMY', 'YMD', 'MY', 'YM', 'MD', 'D', 'M', 'Y'];

export function renderTextColumnFormats(
  designer: BodyProps['designer'],
  data: BodyProps['data'],
  update: BodyProps['update'],
  wizard: TextToColumnsData & { selectedColumn: number },
  formats: TextColumnFormat[],
  fields: string[][],
  token: GlobalToken,
) {
  const setFormat = (patch: Partial<TextColumnFormat>): void => {
    const next = formats.map((format, index) =>
      index === wizard.selectedColumn ? { ...format, ...patch } : format,
    );
    update('formats', next);
  };
  return (
    <>
      {/* TASK 152: the trial's step-3 format column is the same radio group widget
       * (`radiogroup:General@32,93 168x96`, radios 16x14 at x=33, 24px pitch). */}
      <TemplateGroupBox
        className="gc-t2c-format"
        label={T('columnDataFormat', 'Column data format')}
      >
        <CustomRadioGroup className="gc-t2c-format-radios">
          <TemplateRadio
            label={T('general', 'General')}
            checked={
              (formats[wizard.selectedColumn] ?? formats[0])?.format ===
              'General'
            }
            onSelect={() => setFormat({ format: 'General' })}
          />
          <TemplateRadio
            label={T('text', 'Text')}
            checked={formats[wizard.selectedColumn]?.format === 'Text'}
            onSelect={() => setFormat({ format: 'Text' })}
          />
          <Flex wrap align="center" gap="small" className="gc-t2c-date-row">
            <TemplateRadio
              label={T('date', 'Date:')}
              checked={formats[wizard.selectedColumn]?.format === 'Date'}
              onSelect={() => setFormat({ format: 'Date' })}
            />
            <DialogCombo
              className="gc-t2c-date-type"
              ariaLabel="Date type"
              value={formats[wizard.selectedColumn]?.dateType ?? 'MDY'}
              options={DATE_TYPES.map((text) => ({ text, value: text }))}
              onChange={(value) => setFormat({ dateType: String(value) })}
            />
          </Flex>
          <TemplateRadio
            label={T('doNotImportColumnSkip', 'Do not import column (skip)')}
            checked={formats[wizard.selectedColumn]?.format === 'Skip'}
            onSelect={() => setFormat({ format: 'Skip' })}
          />
        </CustomRadioGroup>
        <div className="gc-t2c-format-help">
          &apos;General&apos; converts numeric values to numbers, date values to
          dates, and all remaining values to text.
        </div>
        <Button
          size="small"
          className="gc-t2c-advanced"
          onClick={() => update('advancedOpen', !data.advancedOpen)}
        >
          {T('advanced', 'Advanced...')}
        </Button>
      </TemplateGroupBox>
      {data.advancedOpen === true && (
        <Flex
          wrap
          gap="small"
          className="gc-t2c-advanced-panel"
          style={{
            padding: token.paddingSM,
            border: `${token.lineWidth}px solid ${token.colorBorder}`,
            borderRadius: token.borderRadius,
          }}
        >
          <label className="gc-t2c-advanced-field">
            <span>{T('thousandsSeparator', 'Thousands separator:')}</span>
            <Input
              style={{ width: token.controlHeight * 2 }}
              size="small"
              type="text"
              maxLength={1}
              value={String(
                formats[wizard.selectedColumn]?.thousandsSeparator ?? '',
              )}
              onChange={(event) =>
                setFormat({ thousandsSeparator: event.target.value })
              }
            />
          </label>
          <label className="gc-t2c-advanced-field">
            <span>{T('decimalSymbol', 'Decimal symbol:')}</span>
            <Input
              style={{ width: token.controlHeight * 2 }}
              size="small"
              type="text"
              maxLength={1}
              value={String(
                formats[wizard.selectedColumn]?.decimalSeparator ?? '',
              )}
              onChange={(event) =>
                setFormat({ decimalSeparator: event.target.value })
              }
            />
          </label>
        </Flex>
      )}
      <Flex wrap align="center" gap="small" className="gc-t2c-destination-row">
        <span>{T('destination', 'Destination')}</span>
        <Input
          style={{
            flex: '1 1 auto',
            width: token.controlHeight * 6,
            minWidth: 0,
          }}
          size="small"
          aria-label={T('destination', 'Destination')}
          className="gc-t2c-destination"
          value={String(wizard.destination)}
          onChange={(event) => update('destination', event.target.value)}
        />
        <RangePickerTrigger
          tabIndex={-1}
          data-dialog-default-enter
          aria-label={T('destination', 'Destination')}
          onClick={() => update('destination', selectionAddress(designer))}
        />
      </Flex>
      <TemplateGroupBox
        className="gc-t2c-preview-group"
        label={T('dataPreview', 'Data preview')}
      >
        <PreviewGrid
          fields={fields.slice(0, 10)}
          formats={formats}
          selectedColumn={wizard.selectedColumn}
          onColumnClick={(index) => update('selectedColumn', index)}
        />
      </TemplateGroupBox>
    </>
  );
}
