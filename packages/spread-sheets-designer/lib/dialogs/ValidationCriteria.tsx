import { Flex } from 'antd';
import React, { type FC } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { DialogCombo } from './DialogCombo.tsx';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { ValidationCheckbox } from './ValidationCheckbox.tsx';
import { ValidationRangeField } from './ValidationRangeField.tsx';
import { dh } from './dialog-render-values.ts';

interface ValidationCriteriaProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

export const ValidationCriteria: FC<ValidationCriteriaProps> = ({
  designer,
  data,
  update,
}) => {
  const kind = String(data.validationType ?? 'Any value');
  const anyValue = kind === 'Any value',
    list = kind === 'List',
    custom = kind === 'Custom';
  const between = [6, 7].includes(Number(data.operator));
  /* TASK 146 battery (validation/dataValidation, official combo probe): the trial labels the single
   * value field by comparison direction — "Minimum:" for greater(OrEqual), "Maximum:" for
   * less(OrEqual), "Value:" for equal/not equal. */
  const singleValueLabel = (operator: number): string => {
    if (operator === 2 || operator === 3)
      return dh(designer, 'minimum', 'Minimum:');
    if (operator === 4 || operator === 5)
      return dh(designer, 'maximum', 'Maximum:');
    return dh(designer, 'dvValue', 'Value:');
  };
  const firstValueLabel = (): string => {
    if (list) return dh(designer, 'source', 'Source:');
    if (custom) return dh(designer, 'formula', 'Formula:');
    if (!between) return singleValueLabel(Number(data.operator));
    switch (kind) {
      case 'Date':
        return dh(designer, 'startDate', 'Start date:');
      case 'Time':
        return dh(designer, 'startTime', 'Start time:');
      default:
        return dh(designer, 'minimum', 'Minimum:');
    }
  };
  const secondValueLabel = (): string => {
    switch (kind) {
      case 'Date':
        return dh(designer, 'endDate', 'End date:');
      case 'Time':
        return dh(designer, 'endTime', 'End time:');
      default:
        return dh(designer, 'maximum', 'Maximum:');
    }
  };
  const dialogTitle = String(
    data.dialogTitle ?? dh(designer, 'dataValidation', 'Data Validation'),
  );
  const field = (label: string, path: string): React.ReactElement => (
    <ValidationRangeField
      label={label}
      dialogTitle={dialogTitle}
      value={String(data[path] ?? '')}
      onChange={(next) => update(path, next)}
    />
  );
  // Keep Allow, Data, the checkbox column and value fields in that DOM order.
  // The checkbox column can wrap instead of overlaying the other controls.
  return (
    <TemplateGroupBox
      className="gc-validation-criteria"
      label={dh(designer, 'validationCriteria', 'Validation Criteria')}
    >
      <Flex vertical gap="small" className="gc-dv-crit">
        <Flex align="end" wrap gap="middle" className="gc-dv-crit-row">
          <Flex
            vertical
            gap="small"
            className="gc-dv-crit-left"
            style={{ minWidth: 0, maxWidth: '100%' }}
          >
            <Flex vertical className="gc-dv-field">
              {dh(designer, 'allow', 'Allow:')}
              <DialogCombo
                className="gc-dv-type"
                ariaLabel={dh(designer, 'allow', 'Allow:')}
                value={kind}
                options={[
                  'Any value',
                  'Whole number',
                  'Decimal',
                  'Date',
                  'List',
                  'Text length',
                  'Custom',
                ].map((kind) => ({
                  text: dh(
                    designer,
                    `dv${kind.replace(/[^A-Za-z]/g, '')}`,
                    kind,
                  ),
                  value: kind,
                }))}
                onChange={(next) => update('validationType', String(next))}
              />
            </Flex>
            {/* TASK 149 (ex/dv-settings allow-custom/allow-list-ok, official): the trial keeps the "Data:" operator
             * combo visible for List and Custom too (showing "between"); it is only inert there. */}
            <Flex vertical className="gc-dv-field">
              {dh(designer, 'data', 'Data:')}
              <DialogCombo
                className="gc-dv-operator"
                ariaLabel={dh(designer, 'data', 'Data:')}
                disabled={anyValue}
                value={String(data.operator ?? 6)}
                options={[
                  { key: 'between', text: 'between', value: 6 },
                  { key: 'notBetween', text: 'not between', value: 7 },
                  { key: 'equalTo', text: 'equal to', value: 0 },
                  { key: 'notEqualTo', text: 'not equal to', value: 1 },
                  { key: 'greaterThan', text: 'greater than', value: 2 },
                  { key: 'lessThan', text: 'less than', value: 4 },
                  {
                    key: 'greaterThanOrEqual',
                    text: 'greater than or equal to',
                    value: 3,
                  },
                  {
                    key: 'lessThanOrEqual',
                    text: 'less than or equal to',
                    value: 5,
                  },
                ].map((option) => ({
                  text: dh(designer, option.key, option.text),
                  value: option.value,
                }))}
                onChange={(next) => update('operator', Number(next))}
              />
            </Flex>
          </Flex>
          <Flex vertical gap="small" className="gc-dv-crit-right">
            <ValidationCheckbox
              checked={data.ignoreBlank === true}
              disabled={anyValue}
              onChange={(next) => update('ignoreBlank', next)}
              label={dh(designer, 'ignoreBlank', 'Ignore Blank')}
            />
            {list && (
              <ValidationCheckbox
                checked={data.inCellDropdown !== false}
                onChange={(next) => update('inCellDropdown', next)}
                label={dh(designer, 'inCellDropdown', 'In-cell dropdown')}
              />
            )}
          </Flex>
        </Flex>
        {!anyValue && (
          <>
            {field(firstValueLabel(), 'source')}
            {between &&
              !list &&
              !custom &&
              field(secondValueLabel(), 'formula2')}
          </>
        )}
      </Flex>
    </TemplateGroupBox>
  );
};
