import { Radio, type RadioProps } from 'antd';
import type { FC, KeyboardEvent } from 'react';
import { useRadioName } from './radio-name-context.ts';

interface TemplateRadioProps extends Pick<
  RadioProps,
  'checked' | 'className' | 'value' | 'disabled' | 'name'
> {
  label: string;
  onSelect: () => void;
}

const radioSelector = '.gc-template-radio input[type="radio"]:not([disabled])';

function moveSelection(input: HTMLInputElement, step: number): void {
  // Preserve the nearest-container navigation of standalone template radios,
  // including the separate columns of Paste Special.
  let parent = input.closest('.gc-template-radio')?.parentElement;
  while (parent) {
    const radios = Array.from(
      parent.querySelectorAll<HTMLInputElement>(radioSelector),
    );
    if (radios.length > 1) {
      const next =
        radios[(radios.indexOf(input) + step + radios.length) % radios.length];
      next?.focus();
      next?.click();
      return;
    }
    parent = parent.parentElement;
  }
}

/** Bound radio with the template's explicit Tab and arrow/Space model. */
export const TemplateRadio: FC<TemplateRadioProps> = ({
  checked,
  className,
  value,
  disabled,
  label,
  onSelect,
  name,
}) => {
  const contextName = useRadioName();
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    const input = event.target;
    if (disabled || !(input instanceof HTMLInputElement)) return;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        event.preventDefault();
        event.stopPropagation();
        moveSelection(input, 1);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        event.preventDefault();
        event.stopPropagation();
        moveSelection(input, -1);
        break;
      case ' ':
        event.preventDefault();
        event.stopPropagation();
        onSelect();
        break;
      default:
        break;
    }
  };
  return (
    <Radio
      className={
        className ? `gc-template-radio ${className}` : 'gc-template-radio'
      }
      value={value}
      checked={checked}
      disabled={disabled}
      name={name ?? contextName}
      aria-label={label}
      tabIndex={0}
      onChange={onSelect}
      onKeyDown={handleKeyDown}
    >
      {label}
    </Radio>
  );
};
