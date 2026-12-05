import type { FC } from 'react';
import { Space, Input } from 'antd';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';

/* TASK 152 (`domp-official.json` cfT1/cfDefault): the trial's editable value field is
 * `span.gc-designer-range-select > input.gc-designer-range-select-input (114x16 or 128x16,
 * transparent) + div[role=button].gc-designer-range-select-button (22x22, range-picker glyph)` —
 * the battery keys both by their aria-label, which on the trial falls back to the DIALOG TITLE
 * ("New Formatting Rule"). `title` carries that string here. */
interface CfRangeInputProps {
  value: string;
  onChange: (value: string) => void;
  title: string;
  className?: string;
  disabled?: boolean;
}

export const CfRangeInput: FC<CfRangeInputProps> = ({
  value,
  onChange,
  title,
  className,
  disabled,
}) => {
  return (
    <Space.Compact
      className={`gc-cf-range-select${className ? ` ${className}` : ''}`}
    >
      <Input
        size="small"
        aria-label={title}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
      <RangePickerTrigger
        aria-label={title}
        tabIndex={-1}
        disabled={disabled}
        data-dialog-default-enter
      />
    </Space.Compact>
  );
};
