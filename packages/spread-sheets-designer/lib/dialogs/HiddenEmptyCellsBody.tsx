import { Checkbox, Flex, Typography } from 'antd';
import type { FC } from 'react';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { TemplateRadio } from './TemplateRadio.tsx';
import { T } from './t.ts';

interface HiddenEmptyCellsBodyProps {
  data: Record<string, unknown>;
  update: (path: string, value: unknown) => void;
}

/** The chart's blank-cell display and visibility options. */
export const HiddenEmptyCellsBody: FC<HiddenEmptyCellsBodyProps> = ({
  data,
  update,
}) => {
  const blanks = Number(data.blanks ?? 0);
  const choices = [
    { value: 0, label: T('gaps', 'Gaps') },
    { value: 1, label: T('zero', 'Zero') },
    {
      value: 2,
      label: T('connectDataPoints', 'Connect data points with line'),
    },
  ];
  const checks = [
    {
      key: 'naAsBlank',
      label: T('showNaAsEmpty', 'Show #N/A as an empty cell'),
    },
    {
      key: 'hidden',
      label: T('showHiddenData', 'Show data in hidden rows and columns'),
    },
  ];
  return (
    <Flex
      vertical
      gap="middle"
      className="sd-hidden-empty-body"
      style={{ minWidth: 0 }}
    >
      <Flex wrap gap="middle" align="start" className="sd-hidden-empty-line">
        <Typography.Text className="sd-hidden-empty-caption">
          {T('showEmptyCellAs', 'Show empty cell as:')}
        </Typography.Text>
        <CustomRadioGroup className="sd-hidden-empty-radios" name="sd-blanks">
          <Flex vertical gap="small">
            {choices.map(({ value, label }) => (
              <TemplateRadio
                key={value}
                label={label}
                checked={blanks === value}
                onSelect={() => update('blanks', value)}
              />
            ))}
          </Flex>
        </CustomRadioGroup>
      </Flex>
      {checks.map(({ key, label }) => (
        <Checkbox
          key={key}
          className="gc-template-checkbox"
          aria-label={label}
          checked={data[key] === true}
          skipGroup
          onChange={(event) => update(key, event.target.checked)}
        >
          {label}
        </Checkbox>
      ))}
    </Flex>
  );
};
