import type { FC } from 'react';
import { useDesigner } from '../../store.ts';
import type { RibbonMenuState } from '../../designer-api.ts';
import { commandOf, commandTitle } from '../../app-helpers.ts';
import { functionGalleryCategories } from '../../function-library.ts';
import { FunctionGalleryMenu } from '../function-controls/FunctionGalleryMenu.tsx';
import { HistoryListMenu } from '../menu-controls/HistoryListMenu.tsx';
import { isChartPreviewGallery } from '../chart-galleries.tsx';
import { useRibbonPopupRef } from './useRibbonPopupRef.ts';
import { RibbonPopupSurface } from './RibbonPopupSurface.tsx';
import { findNode } from './ribbon-menu-tree.ts';
import { popupAnchor } from './popup-anchor.ts';
import { popupGallery } from './popup-gallery.ts';
import { popupLayout } from './popup-layout.ts';
import { MenuPopupContents } from './MenuPopupContents.tsx';

/** One ribbon dropdown popup (the leaf or one link of the open chain above). */
interface MenuPopupProps {
  menu: RibbonMenuState;
  isLeaf: boolean;
}

export const MenuPopup: FC<MenuPopupProps> = ({ menu, isLeaf }) => {
  const designer = useDesigner();
  const hostRef = useRibbonPopupRef(menu, isLeaf);
  const command = commandOf(designer, menu.command);
  const node = findNode(designer, menu.command);
  const { hostRect, left, top } = popupAnchor(designer, menu);
  const gallery = popupGallery(menu);
  const isGallery =
    menu.command === 'formatTable2' ||
    menu.command === 'cellStyles' ||
    menu.command === 'namedCellTemplates';
  // The trial sizes a function gallery to its longest function name.
  const isConditionalGallery = [
    'dataBar',
    'colorScalesList',
    'iconSetList',
  ].includes(menu.command);
  const isFunctionGallery =
    menu.command === 'moreFunctions' ||
    menu.command in functionGalleryCategories;
  if (isFunctionGallery)
    return (
      <FunctionGalleryMenu
        command={menu.command}
        left={left}
        top={top}
        hostRef={hostRef}
      />
    );
  // TASK 157 item 8 (`.probe/t157/k41-undolist-labels.mjs`): the Undo/Redo list leaves open a
  // history list built from the workbook's undo manager (rows 92x28 at the leaf's left).
  if (menu.command === 'undoList' || menu.command === 'redoList')
    return (
      <RibbonPopupSurface
        hostRef={hostRef}
        className="gc-designer-ribbon-dropdown gc-designer-ribbon-menu-host"
        style={{
          position: 'absolute',
          left,
          top,
          zIndex: 10000,
          width: 'max-content',
          maxWidth: hostRect.width > 12 ? hostRect.width - 12 : undefined,
        }}
      >
        <HistoryListMenu menu={menu} />
      </RibbonPopupSurface>
    );
  const { isColor, isCombo, isGroupMenu, style } = popupLayout(
    menu,
    command,
    hostRect,
    left,
    top,
    gallery,
    isGallery,
    isConditionalGallery,
  );
  return (
    <RibbonPopupSurface
      hostRef={hostRef}
      className={`gc-designer-ribbon-dropdown${isCombo ? ' sd-combo-dropdown' : ''}${isGroupMenu ? ' gc-designer-group-menu' : ''}${menu.command === 'conditionFormat' ? ' gc-designer-condition-menu' : ''}${menu.command === 'sparklineGallery' ? ' sparklineGallery-dropdown-container' : ''}${menu.command === 'margins' ? ' gc-designer-ribbon-margins' : ''}${isChartPreviewGallery(menu.command) ? ' gc-designer-large-icon' : ''} gc-designer-dropdown-slide-in`}
      style={style}
      role="menu"
      aria-label={
        isChartPreviewGallery(menu.command) ||
        menu.command === 'pasteAll' ||
        isGallery ||
        isConditionalGallery
          ? commandTitle(designer, command, menu.command) || undefined
          : undefined
      }
    >
      <MenuPopupContents
        menu={menu}
        node={node}
        command={command}
        isGallery={isGallery}
        isColor={isColor}
        isCombo={isCombo}
      />
    </RibbonPopupSurface>
  );
};
