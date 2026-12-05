import { Divider, Flex } from 'antd';
import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import { resource } from '../../app-helpers.ts';
import { localizedText } from '../../resolve.ts';
import { cellStyleGroups, customCellStyles } from '../../commands/actions.ts';
import { StyleGalleryGroup } from './StyleGalleryGroup.tsx';
import { StyleGalleryAction } from './StyleGalleryAction.tsx';
import { BuiltInCellStyleTile } from './BuiltInCellStyleTile.tsx';
import { CustomCellStyleTile } from './CustomCellStyleTile.tsx';

export const CellStylesGallery: FC = () => {
  const designer = useDesigner();
  const custom = customCellStyles(designer);
  const label = (text: string): string =>
    localizedText(designer.resources, text, 'ribbon.cellStyles');
  return (
    <Flex vertical className="os-gallery gc-designer-cell-styles-gallery">
      {custom.length > 0 && (
        <StyleGalleryGroup
          title={resource(designer, '${res.ribbon.menus.custom}') || 'Custom'}
        >
          {custom.map((style) => (
            <CustomCellStyleTile key={style.name} style={style} />
          ))}
        </StyleGalleryGroup>
      )}
      {cellStyleGroups.map((group) => (
        <StyleGalleryGroup key={group.name} title={label(group.name)}>
          {group.styles.map((style) => (
            <BuiltInCellStyleTile key={style.name} style={style} />
          ))}
        </StyleGalleryGroup>
      ))}
      <Divider className="os-gallery-divider" />
      <StyleGalleryAction
        label={
          resource(designer, '${res.ribbon.home.newCellStyle}') ||
          'New Cell Style...'
        }
        icon="gallery-new-cell-style"
        action={() => designer.showNewCellStyleDialog()}
      />
      <StyleGalleryAction
        label={
          resource(designer, '${res.ribbon.menus.manageCellStates}') ||
          'Manage Cell States'
        }
        icon="gallery-manage-cell-states"
        action={() => designer.showManageCellStatesDialog()}
      />
    </Flex>
  );
};
