import { Divider, Flex } from 'antd';
import type { FC } from 'react';
import type { MenuNode } from '../menu-controls/ribbon-menu-model.ts';
import { RibbonCommandMenu } from '../menu-controls/RibbonCommandMenu.tsx';
import { PasteSection } from './PasteSection.tsx';

interface PasteGalleryMenuProps {
  node?: MenuNode;
}

export const PasteGalleryMenu: FC<PasteGalleryMenuProps> = ({ node }) => {
  const children =
    typeof node === 'object'
      ? [...(node.children ?? []), ...(node.commands ?? [])]
      : [];
  return (
    <Flex vertical className="os-paste-gallery">
      {children.map((child, index) => (
        <PasteGalleryEntry key={index} child={child} />
      ))}
    </Flex>
  );
};

interface PasteGalleryEntryProps {
  child: MenuNode;
}

const PasteGalleryEntry: FC<PasteGalleryEntryProps> = ({ child }) => {
  if (
    child === 'separator' ||
    (typeof child === 'object' && child.type === 'separator')
  )
    return <Divider className="os-cf-divider" />;
  if (typeof child === 'object' && child.type === 'group')
    return <PasteSection section={child} />;
  return <RibbonCommandMenu nodes={[child]} />;
};
