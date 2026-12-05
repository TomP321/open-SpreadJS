import { Button, Flex } from 'antd';
import type { FC } from 'react';

interface FormatTabStripProps {
  items: { key: string; label: string; disabled?: boolean }[];
  active: string;
  onSelect?: (key: string) => void;
  announceSelection?: boolean;
  className?: string;
}

/** Tabs has a roving Tab stop and arrow navigation; these click-only tabs
 * preserve the dialog's explicit no-Tab-stop / no-arrow-switch contract. */
export const FormatTabStrip: FC<FormatTabStripProps> = ({
  items,
  active,
  onSelect,
  announceSelection,
  className,
}) => (
  <Flex
    className={className ?? 'gc-format-tab-bar'}
    role="tablist"
    gap="small"
    wrap
  >
    {items.map((item) => (
      <Button
        key={item.key}
        size="small"
        role="tab"
        tabIndex={-1}
        type={item.key === active ? 'primary' : 'default'}
        className={
          item.key === active ? 'gc-dialog-tab selected' : 'gc-dialog-tab'
        }
        aria-selected={announceSelection ? item.key === active : undefined}
        aria-disabled={item.disabled || undefined}
        disabled={item.disabled}
        data-dialog-default-enter
        data-dialog-focus-ignore
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => onSelect?.(item.key)}
      >
        {item.label}
      </Button>
    ))}
  </Flex>
);
