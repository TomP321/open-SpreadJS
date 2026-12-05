import { Checkbox } from 'antd';
import type { FC, KeyboardEvent } from 'react';

interface TemplateCheckboxProps {
  checked: boolean;
  label: string;
  className?: string;
  onChange: (checked: boolean) => void;
}

/** A bound template checkbox with the dialog's existing Space/Enter activation model. */
export const TemplateCheckbox: FC<TemplateCheckboxProps> = ({
  checked,
  label,
  className,
  onChange,
}) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      onChange(!checked);
    }
  };
  return (
    <Checkbox
      className={
        className ? `gc-template-checkbox ${className}` : 'gc-template-checkbox'
      }
      aria-label={label}
      checked={checked}
      tabIndex={0}
      skipGroup
      onKeyDown={handleKeyDown}
      onChange={(event) => onChange(event.target.checked)}
    >
      {label}
    </Checkbox>
  );
};
