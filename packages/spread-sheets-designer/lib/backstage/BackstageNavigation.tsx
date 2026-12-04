import { Button, Flex, Menu, theme } from 'antd';
import type { FC } from 'react';
import type { MenuProps } from 'antd';
import { resolveText } from '../resolve.ts';
import { useDesigner } from '../store.ts';
import { useFileMenuText } from './useFileMenuText.ts';

const groups = [['New'], ['Open', 'Save'], ['Import', 'Export'], ['Print'], ['Info']];

interface BackstageNavigationProps {
  category: string;
  onChange: (category: string) => void;
}

export const BackstageNavigation: FC<BackstageNavigationProps> = ({ category, onChange }) => {
  const d = useDesigner();
  const label = useFileMenuText();
  const { token } = theme.useToken();
  const items: NonNullable<MenuProps['items']> = [];
  groups.forEach((group, index) => {
    if (index > 0) items.push({ type: 'divider' });
    for (const key of group) {
      // Menu forwards accessibility attributes to its rendered item.
      const item = { key, label: label(key), role: 'menuitemradio', 'aria-checked': key === category };
      items.push(item);
    }
  });
  const close = (): void => { d.fileMenuOpen = false; d.invalidate(); };
  const backLabel = resolveText('${res.back}', d.resources) || 'Back';
  return (
    <Flex className="gc-designer-backstage-menu" vertical gap="small"
      style={{ background: token.colorBgContainer, padding: token.paddingSM,
        borderInlineEnd: `${token.lineWidth}px ${token.lineType} ${token.colorBorderSecondary}` }}>
      <Button aria-label={backLabel} onClick={close}
        icon={<span aria-hidden="true" style={{ fontSize: token.controlHeightSM }}>←</span>}>{backLabel}</Button>
      <Menu items={items} selectedKeys={[category]} onClick={({ key }) => onChange(key)} />
    </Flex>
  );
};
