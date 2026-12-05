import { type FC, type ReactElement, useState } from 'react';
import { Dropdown, Flex, Typography, type MenuProps } from 'antd';
import type { menuRows, StatusBarToggles } from './status-bar-menu-model.ts';

interface StatusBarMenuProps {
  rows: ReturnType<typeof menuRows>;
  toggles: StatusBarToggles;
  onToggle: (key: keyof StatusBarToggles) => void;
  children: ReactElement;
}

export const StatusBarMenu: FC<StatusBarMenuProps> = ({
  rows,
  toggles,
  onToggle,
  children,
}) => {
  const [open, setOpen] = useState(false);
  const items: MenuProps['items'] = rows.map((row) => ({
    key: row.key,
    label: (
      <Flex align="center" justify="space-between" gap="large">
        <Typography.Text>{row.label}</Typography.Text>
        {row.value !== null && (
          <Typography.Text type="secondary">{row.value}</Typography.Text>
        )}
      </Flex>
    ),
    // Selection is visible and available even when no aggregate value is shown.
    icon: <span aria-hidden="true">{toggles[row.key] ? '✓' : '\u00a0'}</span>,
    'aria-label': row.label,
    'aria-description': row.value ?? undefined,
  }));
  return (
    <Dropdown
      trigger={['contextMenu']}
      placement="topLeft"
      open={open}
      onOpenChange={setOpen}
      autoFocus
      menu={{
        items,
        multiple: true,
        selectable: true,
        selectedKeys: rows
          .filter((row) => toggles[row.key])
          .map((row) => row.key),
        onClick: ({ key }) => {
          const row = rows.find((item) => item.key === key);
          if (row) onToggle(row.key);
          setOpen(false);
        },
      }}
    >
      {children}
    </Dropdown>
  );
};
