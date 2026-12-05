import { Flex, Input } from 'antd';
import type { FC } from 'react';
import type { DesignerApi } from '../designer-api.ts';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';

interface RangePickerEditorProps {
  designer: DesignerApi;
  label: string;
  className?: string;
  value: string;
  onChange: (value: string) => void;
}

export const RangePickerEditor: FC<RangePickerEditorProps> = ({
  designer,
  label,
  className,
  value,
  onChange,
}) => {
  const handlePick = (): void => {
    const range = designer
      .getWorkbook()
      .getActiveSheet()
      .getSelections?.()
      ?.find(Boolean);
    // Keep the template editor's existing reference conversion distinct from RangePickButton.
    if (range)
      onChange(
        `${String.fromCharCode(65 + Math.max(0, range.col))}${Math.max(0, range.row) + 1}:${String.fromCharCode(65 + Math.max(0, range.col + Math.max(1, range.colCount) - 1))}${Math.max(0, range.row + Math.max(1, range.rowCount) - 1)}`,
      );
  };
  return (
    <Flex className="gc-range-picker-editor" align="center" gap="small">
      <Input
        size="small"
        className={`gc-dialog-input gc-template-input ${className ?? ''}`}
        type="text"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {/* Unlike the separate template range button, this picker is not a Tab stop. */}
      <RangePickerTrigger
        aria-label={label}
        tabIndex={-1}
        onClick={handlePick}
      />
    </Flex>
  );
};
