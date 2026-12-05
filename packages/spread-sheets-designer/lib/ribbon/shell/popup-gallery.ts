import type { RibbonMenuState } from '../../designer-api.ts';
import {
  chartPreviewGalleries,
  isChartPreviewGallery,
} from '../chart-galleries.tsx';

/** TASK 113: the trial clamps the Format Table gallery to the space left under the ribbon
 *  (host height − gallery top − 26 px; measured 576 px visible at a 720 px host, natural
 *  614 px at 800 px) and scrolls inside it with overflow auto. */
export function galleryMaxHeightFor(hostHeight: number, top: number): number {
  return Math.max(200, hostHeight - top - 26);
}

export function popupGallery(menu: RibbonMenuState) {
  // Widths/heights of the Insert-tab galleries as measured in the trial's DOM.
  const insertGalleries: Record<string, { width: number; maxHeight?: number }> =
    {
      insertShape: { width: 350, maxHeight: undefined },
      shapeFormatInsertShapes: { width: 350, maxHeight: undefined },
      shapeStylesMore: { width: 430 },
      insertFormControlShape: { width: 200 },
      sparklineGallery: { width: 490 },
      // TASK 74: Chart Design gallery popups (outer rects measured on the trial,
      // `.probe/t74/measure29-official.json`: 200×232 / 235×510 / 915×308).
      quickLayout: { width: 200, maxHeight: 232 },
      quickLayoutListContent: { width: 200, maxHeight: 232 },
      changeColors: { width: 235, maxHeight: 510 },
      chartStyle: { width: 915, maxHeight: 308 },
      pivotTableStyle: { width: 520, maxHeight: undefined },
      ThemeSetting: { width: 286, maxHeight: 440 },
      ThemeColors: { width: 250, maxHeight: 420 },
      ThemeFonts: { width: 235, maxHeight: 420 },
    };
  // Chart-preview galleries: outer host sizes measured from the trial DOM (TASK 60 item 2).
  const gallery =
    insertGalleries[menu.command] ??
    (isChartPreviewGallery(menu.command)
      ? {
          width: chartPreviewGalleries[menu.command].width,
          maxHeight: chartPreviewGalleries[menu.command].height,
        }
      : undefined);
  return gallery;
}
