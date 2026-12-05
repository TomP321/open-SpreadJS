import type { CSSProperties } from 'react';
import type { RibbonMenuState } from '../../designer-api.ts';
import type { ICommand } from '../../types.ts';
import { isChartPreviewGallery } from '../chart-galleries.tsx';
import { galleryMaxHeightFor, type popupGallery } from './popup-gallery.ts';
import { popupFlipWidth, popupExplicitWidth } from './popup-widths.ts';

export function popupLayout(
  menu: RibbonMenuState,
  command: ICommand | undefined,
  hostRect: DOMRect,
  left: number,
  top: number,
  gallery: ReturnType<typeof popupGallery>,
  isGallery: boolean,
  isConditionalGallery: boolean,
): {
  isColor: boolean;
  isCombo: boolean;
  isGroupMenu: boolean;
  style: CSSProperties;
} {
  const maxWidth = command?.dropdownMaxWidth ?? 500;
  const isChartGallery =
    isChartPreviewGallery(menu.command) ||
    [
      'quickLayout',
      'quickLayoutListContent',
      'changeColors',
      'chartStyle',
    ].includes(menu.command);
  const availableWidth = hostRect.width - 12;
  const galleryWidth =
    isChartGallery && gallery && availableWidth > 0
      ? Math.min(gallery.width, availableWidth)
      : (gallery?.width ?? 0);
  const galleryHeight =
    isChartGallery && gallery?.maxHeight && hostRect.height > 0
      ? Math.min(gallery.maxHeight, galleryMaxHeightFor(hostRect.height, top))
      : gallery?.maxHeight;
  const isGroupMenu = menu.command.startsWith('group:');
  const flipWidth = popupFlipWidth(menu, command, galleryWidth);
  if (!isGroupMenu && flipWidth && left + flipWidth > hostRect.width - 6)
    left = Math.max(6, hostRect.width - flipWidth - (isGallery ? 10 : 6));
  const formatTableMaxHeight = galleryMaxHeightFor(hostRect.height, top);
  const styleGalleryWidths: Record<string, number> = {
    namedCellTemplates: command?.dropdownMaxWidth ?? 634,
    cellStyles: 644,
  };
  const preferredStyleGalleryWidth = styleGalleryWidths[menu.command] ?? 520;
  const styleGalleryWidth = Math.min(
    preferredStyleGalleryWidth,
    availableWidth > 0 ? availableWidth : Infinity,
  );
  /* TASK 158 (`.probe/t158/v26.json`, both sides at a 956px host): the trial Shapes gallery is a
   * fixed-height scroll box — natural 610 px, and the TASK 113 clamp (`host − top − 26`) only
   * kicks in when the host is shorter than that. Ours capped it at the 576 px measured on the
   * 720 px host, which shrank the popup 34 px on a tall host. */
  const insertGalleryMaxHeight =
    menu.command === 'insertShape' || menu.command === 'shapeFormatInsertShapes'
      ? Math.min(610, formatTableMaxHeight)
      : undefined;
  const isColor = command?.type === 'colorPicker';
  const isCombo =
    command?.type === 'comboBox' || command?.type === 'editableSelect';
  // Native Ant Design command lists grow with their captions and consumer font size.
  const isCommandList =
    !isColor &&
    !isCombo &&
    !isGroupMenu &&
    !gallery &&
    !isGallery &&
    ![
      'dataBar',
      'colorScalesList',
      'iconSetList',
      'pasteAll',
      'margins',
    ].includes(menu.command);
  const explicitWidth = popupExplicitWidth(
    menu,
    command,
    galleryWidth,
    isCombo,
  );
  let popupMaxWidth = isGallery ? styleGalleryWidth : galleryWidth || maxWidth;
  if ((isCommandList || isConditionalGallery) && availableWidth > 0)
    popupMaxWidth = availableWidth;
  let popupWidth: CSSProperties['width'] = isGallery
    ? styleGalleryWidth
    : explicitWidth;
  if (isCommandList) popupWidth = 'max-content';
  return {
    isColor,
    isCombo,
    isGroupMenu,
    // TASK 113: the trial clamps the Format Table gallery to the space left under the
    // ribbon (see `galleryMaxHeightFor`) and scrolls inside when clamped. The fixed 512 px
    // cap from TASK 111 was a regression against the 0.5 % gate at 800 px height.
    style: {
      left,
      top,
      minWidth:
        explicitWidth && !isGallery && !isCommandList
          ? explicitWidth
          : undefined,
      maxWidth: popupMaxWidth,
      maxHeight:
        isGallery || isConditionalGallery
          ? formatTableMaxHeight
          : (insertGalleryMaxHeight ?? galleryHeight),
      overflowY:
        isGallery || isConditionalGallery || insertGalleryMaxHeight
          ? 'auto'
          : undefined,
      width: popupWidth,
      zIndex: 10000,
    },
  };
}
