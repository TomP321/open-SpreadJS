import { Checkbox, type CheckboxProps } from 'antd';
import type { FC, KeyboardEvent } from 'react';

interface ValidationCheckboxProps extends Pick<
  CheckboxProps,
  'checked' | 'disabled'
> {
  label: string;
  className?: string;
  onChange: (checked: boolean) => void;
}

export const ValidationCheckbox: FC<ValidationCheckboxProps> = ({
  checked,
  disabled,
  label,
  className,
  onChange,
}) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (!disabled && event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      onChange(!checked);
    }
  };
  // These two validation controls are not Tab stops; Enter is handled by
  // the dialog, unlike the standalone template checkbox.
  return (
    <Checkbox
      className={`gc-template-checkbox${className ? ` ${className}` : ''}`}
      aria-label={label}
      checked={checked}
      disabled={disabled}
      skipGroup
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onChange={(event) => onChange(event.target.checked)}
    >
      {label}
    </Checkbox>
  );
};
