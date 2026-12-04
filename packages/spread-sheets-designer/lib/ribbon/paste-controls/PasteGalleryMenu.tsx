import { Divider, Flex, theme } from 'antd';
import type { FC } from 'react';
import type { MenuNode } from '../menu-controls/ribbon-menu-model.ts';
import { RibbonCommandMenu } from '../menu-controls/RibbonCommandMenu.tsx';
import { PasteSection } from './PasteSection.tsx';

interface PasteGalleryMenuProps {
  node?: MenuNode;
}

export const PasteGalleryMenu: FC<PasteGalleryMenuProps> = ({ node }) => {
  const children = typeof node === 'object' ? [...(node.children ?? []), ...(node.commands ?? [])] : [];
  return (
    <Flex vertical gap="small">
      {children.map((child, index) => <PasteGalleryEntry key={index} child={child} />)}
    </Flex>
  );
};

interface PasteGalleryEntryProps {
  child: MenuNode;
}

const PasteGalleryEntry: FC<PasteGalleryEntryProps> = ({ child }) => {
  const { token } = theme.useToken();
  if (child === 'separator' || (typeof child === 'object' && child.type === 'separator'))
    return <Divider style={{ marginBlock: token.marginXXS }} />;
  if (typeof child === 'object' && child.type === 'group')
    return <PasteSection section={child} />;
  return <RibbonCommandMenu nodes={[child]} />;
};
