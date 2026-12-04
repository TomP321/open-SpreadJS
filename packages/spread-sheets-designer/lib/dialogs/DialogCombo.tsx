import { Button, Dropdown, Flex, Space, Typography } from 'antd';
import { useId, useRef, useState, type FC, type KeyboardEvent, type ComponentRef, type CSSProperties } from 'react';
import type { CustomOption } from './custom-widgets.tsx';
import { DialogComboOptions } from './DialogComboOptions.tsx';

interface DialogComboProps {
  value: unknown;
  options: CustomOption[];
  onChange: (value: unknown) => void;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  fieldTabIndex?: number;
  style?: CSSProperties;
  swatchStyle?: CSSProperties;
  displayText?: string;
  initialHighlight?: number;
}

/** Ant Design popup and buttons with the dialog's non-editable combo keyboard
 * contract. Select itself commits on Tab and wraps arrows; the binding commits
 * only on explicit selection, independently of the highlighted option. */
export const DialogCombo: FC<DialogComboProps> = ({
  value, options, onChange, ariaLabel, className, disabled, fieldTabIndex, style, swatchStyle, displayText, initialHighlight,
}) => {
  const id = useId();
  const field = useRef<ComponentRef<typeof Button>>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIndex = options.findIndex((option) => String(option.value) === String(value ?? ''));
  const expanded = open && !disabled;
  const handleOpenChange = (next: boolean): void => {
    if (next) setActiveIndex(initialHighlight ?? Math.max(0, selectedIndex));
    setOpen(next);
  };
  const handlePick = (index: number): void => {
    setOpen(false);
    const option = options[index];
    if (option && String(option.value) !== String(options[selectedIndex]?.value ?? value)) {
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
      case 'Enter': case ' ':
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
  return <Dropdown open={expanded} onOpenChange={handleOpenChange} disabled={disabled}
    trigger={['click']} destroyOnHidden
    popupRender={() => <DialogComboOptions id={id} label={ariaLabel} options={options}
      selectedIndex={selectedIndex} activeIndex={activeIndex}
      onHighlight={setActiveIndex} onPick={handlePick} />}>
    <Flex className={className} style={style} onKeyDown={handleKeyDown}>
      <Space.Compact block>
        <Button ref={field} size="small" role="combobox" aria-label={ariaLabel}
          aria-haspopup="listbox" aria-disabled={disabled || undefined} aria-expanded={expanded} aria-controls={expanded ? id : undefined}
          aria-activedescendant={expanded && options[activeIndex] ? id + '-' + activeIndex : undefined}
          tabIndex={fieldTabIndex ?? (disabled ? -1 : 0)} disabled={disabled}
          style={{ flex: 1, minWidth: 0, justifyContent: 'start' }}>
          {swatchStyle ? <Flex flex={1} style={{ ...swatchStyle, alignSelf: 'stretch' }} />
            : <Typography.Text ellipsis disabled={disabled}>{displayText ?? options[selectedIndex]?.text ?? ''}</Typography.Text>}
        </Button>
        <Button size="small" aria-label={ariaLabel} tabIndex={-1} disabled={disabled}
          onMouseDown={(event) => event.preventDefault()} onClick={() => field.current?.focus()}>
          <span aria-hidden="true">▾</span>
        </Button>
      </Space.Compact>
    </Flex>
  </Dropdown>;
};
