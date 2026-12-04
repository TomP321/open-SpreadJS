import { Checkbox, Flex } from 'antd';
import type { FC, KeyboardEvent } from 'react';

interface RowCheckboxProps {
  checked: boolean;
  label: string;
  disabled?: boolean;
  className?: string;
  onChange: (checked: boolean) => void;
}

/** Preserve the row Tab stop even when its bound checkbox is disabled. */
export const RowCheckbox: FC<RowCheckboxProps> = ({ checked, label, disabled, onChange, className }) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (!disabled && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      event.stopPropagation();
      onChange(!checked);
    }
  };
  return (
    <Flex className={className} tabIndex={0} onKeyDown={handleKeyDown}
      onClick={(event) => { if (!disabled && event.currentTarget === event.target) onChange(!checked); }}>
      <Checkbox className="gc-template-checkbox" aria-label={label}
        checked={checked} disabled={disabled} tabIndex={-1} skipGroup
        onChange={(event) => onChange(event.target.checked)}>
        {label}
      </Checkbox>
    </Flex>
  );
};
