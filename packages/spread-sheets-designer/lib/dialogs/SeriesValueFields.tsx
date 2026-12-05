import { Flex, Input, Typography, theme } from 'antd';
import type { FC } from 'react';
import { T } from './t.ts';

interface SeriesValueFieldsProps {
  disabled: boolean;
  step: string;
  stop: string;
  onStepChange: (value: string) => void;
  onStopChange: (value: string) => void;
}

/** Keep raw text until the series command interprets the values. */
export const SeriesValueFields: FC<SeriesValueFieldsProps> = ({
  disabled,
  step,
  stop,
  onStepChange,
  onStopChange,
}) => {
  const { token } = theme.useToken();
  const fieldStyle = { flex: `1 1 ${token.controlHeight * 4}px`, minWidth: 0 };
  return (
    <Flex wrap gap="small" className="gc-series-steps">
      <Flex vertical gap="small" style={fieldStyle}>
        <Typography.Text>{T('stepValue', 'Step Value')}</Typography.Text>
        <Input
          size="small"
          className="gc-dialog-input gc-template-input gc-series-step"
          aria-label={T('stepValue', 'Step Value')}
          disabled={disabled}
          value={step}
          onChange={(event) => onStepChange(event.target.value)}
        />
      </Flex>
      <Flex vertical gap="small" style={fieldStyle}>
        <Typography.Text>{T('stopValue', 'Stop Value')}</Typography.Text>
        <Input
          size="small"
          className="gc-dialog-input gc-template-input gc-series-stop"
          aria-label={T('stopValue', 'Stop Value')}
          disabled={disabled}
          value={stop}
          onChange={(event) => onStopChange(event.target.value)}
        />
      </Flex>
    </Flex>
  );
};
