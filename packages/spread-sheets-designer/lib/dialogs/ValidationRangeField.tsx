import { Flex, Input } from 'antd';
import { useId, type FC } from 'react';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';

interface ValidationRangeFieldProps {
  label: string;
  dialogTitle: string;
  value: string;
  onChange: (value: string) => void;
}

export const ValidationRangeField: FC<ValidationRangeFieldProps> = ({
  label,
  dialogTitle,
  value,
  onChange,
}) => {
  const inputId = useId();
  return (
    <Flex vertical className="gc-dv-range-field" gap="small">
      <label htmlFor={inputId}>{label}</label>
      <Flex
        align="center"
        gap="small"
        className="gc-range-picker-editor gc-dv-range-box"
      >
        <Input
          id={inputId}
          size="small"
          aria-label={dialogTitle}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {/* The validation picker has no sheet-selection action yet. Keep its
            Tab stop and default dialog Enter action, without adding a command. */}
        <RangePickerTrigger
          aria-label={dialogTitle}
          data-dialog-default-enter
        />
      </Flex>
    </Flex>
  );
};
