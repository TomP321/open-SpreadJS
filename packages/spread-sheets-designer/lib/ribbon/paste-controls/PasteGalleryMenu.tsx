import { Divider, Flex, theme } from 'antd';
import type { FC, ReactNode } from 'react';
import type { MenuNode } from '../menu-controls/ribbon-menu-model.ts';
import { RibbonCommandMenu } from '../menu-controls/RibbonCommandMenu.tsx';
import { PasteSection } from './PasteSection.tsx';

interface PasteGalleryMenuProps {
  node?: MenuNode;
  renderGallery: (name: string) => ReactNode;
}

export const PasteGalleryMenu: FC<PasteGalleryMenuProps> = ({ node, renderGallery }) => {
  const { token } = theme.useToken();
  const children = typeof node === 'object' ? [...(node.children ?? []), ...(node.commands ?? [])] : [];
  return (
    <Flex vertical gap="small">
      {children.map((child, index) => {
        if (child === 'separator' || (typeof child === 'object' && child.type === 'separator'))
          return <Divider key={index} style={{ marginBlock: token.marginXXS }} />;
        if (typeof child === 'object' && child.type === 'group')
          return <PasteSection key={index} section={child} />;
        return <RibbonCommandMenu key={index} nodes={[child]} renderGallery={renderGallery} />;
      })}
    </Flex>
  );
};
