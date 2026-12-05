import {
  SLICER_DEFAULT_HEIGHT,
  SLICER_DEFAULT_WIDTH,
  SLICER_DEFAULT_X,
  SLICER_DEFAULT_Y,
} from './types.ts';
import type { Slicer } from './slicer.ts';
import type { JsonRecord } from '../../serialization.ts';
import { DEFAULT_SLICER_STYLE } from './state-style.ts';

export function slicerToJson(slicer: Slicer): JsonRecord {
  const anchors = slicer._anchors();
  const props = slicer.propsValue();
  const custom = slicer.customProps;
  return {
    type: String(custom.type ?? 'table'),
    slicerCacheName: slicer.nameInFormula(),
    captionName: slicer.captionName(),
    disableResizingAndMoving: !!custom.disableResizingAndMoving,
    showHeader: custom.showHeader !== false,
    name: slicer.name(),
    isSelected: !!slicer.isSelected(),
    isVisible: slicer.isVisible() !== false,
    isLocked: slicer.isLocked() !== false,
    dynamicMove: !!props.dynamicMove,
    dynamicSize: !!props.dynamicSize,
    x: props.x,
    y: props.y,
    height: props.height,
    width: props.width,
    startRow: anchors.row,
    startColumn: anchors.col,
    startRowOffset: anchors.dy,
    startColumnOffset: anchors.dx,
    endRow: anchors.endRow,
    endColumn: anchors.endCol,
    endRowOffset: anchors.endDy,
    endColumnOffset: anchors.endDx,
    allowResize: props.allowResize !== false,
    allowMove: props.allowMove !== false,
    toImageSrc: slicer.toImageSrc(),
    toImageSrcAsync: {},
    alt: String(custom.alt ?? ''),
    canPrint: custom.canPrint !== false,
    nameInFormula: slicer.nameInFormula(),
    columnCount: Number(slicer.columnCount()),
    itemHeight: Number(slicer.itemHeight()),
    multiSelect: !!custom.multiSelect,
    style: String(custom.style ?? DEFAULT_SLICER_STYLE),
  };
}

export function slicerFromJson(slicer: Slicer, json: JsonRecord): void {
  const custom = slicer.customProps;
  for (const key of [
    'type',
    'captionName',
    'disableResizingAndMoving',
    'showHeader',
    'isSelected',
    'isVisible',
    'isLocked',
    'dynamicMove',
    'dynamicSize',
    'allowResize',
    'allowMove',
    'alt',
    'canPrint',
    'columnCount',
    'itemHeight',
    'multiSelect',
    'sortState',
    'showNoDataItems',
    'showNoDataItemsInLast',
    'visuallyNoDataItems',
  ]) {
    if (json[key] !== undefined) custom[key] = json[key];
  }
  if (typeof json.style === 'string') {
    custom.style = json.style;
    slicer.styleObject = null;
  }
  if (typeof json.slicerCacheName === 'string')
    custom.slicerCacheName = json.slicerCacheName;
  if (typeof json.nameInFormula === 'string')
    custom.nameInFormula = json.nameInFormula;
  if (typeof json.name === 'string' && json.name) slicer.name(json.name, false);
  if (
    typeof json.columnName !== 'string' &&
    typeof json.slicerCacheName === 'string' &&
    json.slicerCacheName.startsWith('TableSlicer_')
  )
    slicer.columnNameValue = json.slicerCacheName.slice('TableSlicer_'.length);
  const props = slicer.propsValue();
  for (const key of ['x', 'y', 'width', 'height'])
    if (typeof json[key] === 'number') props[key] = json[key];
  if (typeof props.x !== 'number') props.x = SLICER_DEFAULT_X;
  if (typeof props.y !== 'number') props.y = SLICER_DEFAULT_Y;
  if (typeof props.width !== 'number') props.width = SLICER_DEFAULT_WIDTH;
  if (typeof props.height !== 'number') props.height = SLICER_DEFAULT_HEIGHT;
  if (
    json.startRow !== undefined &&
    json.endRow !== undefined &&
    json.startColumn !== undefined &&
    json.endColumn !== undefined
  )
    slicer._setAnchors({
      row: Number(json.startRow),
      col: Number(json.startColumn),
      dx: Number(json.startColumnOffset ?? 0),
      dy: Number(json.startRowOffset ?? 0),
      endRow: Number(json.endRow),
      endCol: Number(json.endColumn),
      endDx: Number(json.endColumnOffset ?? 0),
      endDy: Number(json.endRowOffset ?? 0),
    });
  if (typeof json.columnName === 'string')
    slicer.columnNameValue = String(json.columnName);
}
