import { useState, type KeyboardEvent } from 'react';
import type { CustomOption } from './custom-widgets.tsx';

export function useDialogCombo(
  value: unknown,
  options: CustomOption[],
  onChange: (value: unknown) => void,
  disabled?: boolean,
  initialHighlight?: number,
) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIndex = options.findIndex(
    (option) => String(option.value) === String(value ?? ''),
  );
  const expanded = open && !disabled;
  const handleOpenChange = (next: boolean): void => {
    if (next) setActiveIndex(initialHighlight ?? Math.max(0, selectedIndex));
    setOpen(next);
  };
  const handlePick = (index: number): void => {
    setOpen(false);
    const option = options[index];
    if (
      option &&
      String(option.value) !== String(options[selectedIndex]?.value ?? value)
    ) {
      onChange(option.value);
    }
  };
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (disabled) return;
    if (!expanded) {
      if ([' ', 'Enter', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        handleOpenChange(true);
      }
      return;
    }
    switch (event.key) {
      case 'Tab':
        setOpen(false);
        return;
      case 'ArrowDown':
        setActiveIndex((index) => Math.min(options.length - 1, index + 1));
        break;
      case 'ArrowUp':
        setActiveIndex((index) => Math.max(0, index - 1));
        break;
      case 'Home':
        setActiveIndex(0);
        break;
      case 'End':
        setActiveIndex(options.length - 1);
        break;
      case 'Enter':
      case ' ':
        handlePick(activeIndex);
        break;
      case 'Escape':
        setOpen(false);
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  };
  return {
    activeIndex,
    setActiveIndex,
    selectedIndex,
    expanded,
    handleOpenChange,
    handlePick,
    handleKeyDown,
  };
}
