import { Divider, Flex } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';
import { customTableThemeTiles } from '../../dialogs/TableStyleDialogs.tsx';
import { TableThemeTile } from './TableThemeTile.tsx';
import { StyleGalleryGroup } from './StyleGalleryGroup.tsx';
import { StyleGalleryAction } from './StyleGalleryAction.tsx';

const sections = [
  { name: 'Light', count: 21 },
  { name: 'Medium', count: 28 },
  { name: 'Dark', count: 11 },
];

export const TableGallery: FC = () => {
  const designer = useDesigner();
  const customs = customTableThemeTiles(designer);
  const label = (name: string): string =>
    resource(designer, `\${res.ribbon.menus.${name.toLowerCase()}}`) || name;
  return (
    <Flex vertical className="os-gallery">
      {customs.length > 0 && (
        <StyleGalleryGroup title={label('Custom')}>
          {customs.map((tile) => (
            <TableThemeTile
              key={tile.name}
              name={tile.name}
              preview={tile.theme}
            />
          ))}
        </StyleGalleryGroup>
      )}
      {sections.map((section) => (
        <StyleGalleryGroup key={section.name} title={label(section.name)}>
          {Array.from(
            { length: section.count },
            (_, index) => `${section.name.toLowerCase()}${index + 1}`,
          ).map((name) => (
            <TableThemeTile key={name} name={name} />
          ))}
        </StyleGalleryGroup>
      ))}
      <Divider className="os-gallery-divider" />
      <StyleGalleryAction
        label={
          resource(designer, '${res.ribbon.home.newTableStyle}') ||
          'New Table Style...'
        }
        icon="ribbon-button-new-table-style-element"
        action={() => designer.showNewTableStyleDialog()}
      />
    </Flex>
  );
};
