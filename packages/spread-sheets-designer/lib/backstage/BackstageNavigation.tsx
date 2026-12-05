import { Button, Flex, Menu, theme } from 'antd';
import type { FC } from 'react';
import type { MenuProps } from 'antd';
import { resolveText } from '../resolve.ts';
import { useDesigner } from '../store.ts';
import { useFileMenuText } from './useFileMenuText.ts';

const groups = [
  ['New'],
  ['Open', 'Save'],
  ['Import', 'Export'],
  ['Print'],
  ['Info'],
];

interface BackstageNavigationProps {
  category: string;
  onChange: (category: string) => void;
}

export const BackstageNavigation: FC<BackstageNavigationProps> = ({
  category,
  onChange,
}) => {
  const designer = useDesigner();
  const label = useFileMenuText();
  const { token } = theme.useToken();
  const items: NonNullable<MenuProps['items']> = [];
  groups.forEach((group, index) => {
    if (index > 0) items.push({ type: 'divider' });
    for (const key of group) {
      // Menu forwards accessibility attributes to its rendered item.
      const item = {
        key,
        label: label(key),
        className:
          key === category
            ? 'gc-designer-backstage-item gc-list-control-selected-item'
            : 'gc-designer-backstage-item',
        role: 'menuitemradio',
        'aria-checked': key === category,
      };
      items.push(item);
    }
  });
  const handleClose = (): void => {
    designer.fileMenuOpen = false;
    designer.invalidate();
  };
  const backLabel = resolveText('${res.back}', designer.resources) || 'Back';
  return (
    <Flex
      className="gc-designer-backstage-menu"
      vertical
      style={{
        padding: token.paddingSM,
        borderInlineEnd: `${token.lineWidth}px ${token.lineType} ${token.colorBorderSecondary}`,
      }}
    >
      <div className="back-button-container gc-designer-backstage-back-container">
        <Button
          className="gc-designer-backstage-back"
          aria-label={backLabel}
          onClick={handleClose}
        >
          <span
            className="gc-designer-backstage-back-icon"
            aria-hidden="true"
          />
        </Button>
      </div>
      <Menu
        items={items}
        selectedKeys={[category]}
        onClick={({ key }) => onChange(key)}
      />
    </Flex>
  );
};
