import { DatePicker } from 'antd';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import type { FC } from 'react';

dayjs.extend(customParseFormat);

interface GroupingDateInputProps {
  inputId: string;
  value: string;
  onChange: (value: string) => void;
  dateFormat: string;
}

const BINDING_FORMAT = 'M/D/YYYY';
const INPUT_FORMATS = [BINDING_FORMAT, 'MM/DD/YYYY', 'M/DD/YYYY', 'MM/D/YYYY'];

export const GroupingDateInput: FC<GroupingDateInputProps> = ({
  inputId,
  value,
  onChange,
  dateFormat,
}) => {
  const date = dayjs(value, INPUT_FORMATS, true);
  return (
    <DatePicker
      size="small"
      id={inputId}
      format={dateFormat}
      value={date.isValid() ? date : null}
      onChange={(selected) =>
        onChange(selected ? selected.format(BINDING_FORMAT) : '')
      }
    />
  );
};
