import type { PivotTableTimelineSlicer } from './pivot-timeline-slicer.ts';
import type { JsonRecord } from '../../serialization.ts';

export function timelineToJson(receiver: PivotTableTimelineSlicer): JsonRecord {
    const anchors = receiver._anchors();
    const props = receiver.propsValue();
    const custom = receiver.customProps;
    return {
      type: 'timeline',
      slicerCacheName: receiver.nameInFormula(),
      captionName: receiver.captionName(),
      disableResizingAndMoving: !!custom.disableResizingAndMoving,
      showHeader: custom.showHeader !== false,
      name: receiver.name(),
      isSelected: !!receiver.isSelected(),
      isVisible: receiver.isVisible() !== false,
      isLocked: receiver.isLocked() !== false,
      dynamicMove: !!props.dynamicMove,
      dynamicSize: !!props.dynamicSize,
      x: props.x as number,
      y: props.y as number,
      height: props.height as number,
      width: props.width as number,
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
      toImageSrc: receiver.toImageSrc(),
      toImageSrcAsync: {},
      alt: String(custom.alt ?? ''),
      canPrint: custom.canPrint !== false,
      nameInFormula: receiver.nameInFormula(),
      level: receiver.level(),
      showHorizontalScrollbar: custom.showHorizontalScrollbar !== false,
      showSelectionLabel: custom.showSelectionLabel !== false,
      showTimeLevel: custom.showTimeLevel !== false,
      selectionLevel: receiver.level(),
      style: String(custom.style ?? 'TimeSlicerStyleLight1'),
    };
  }

export function timelineFromListJson(receiver: PivotTableTimelineSlicer, json: JsonRecord): void {
    const custom = receiver.customProps;
    for (const key of ['type', 'captionName', 'disableResizingAndMoving', 'showHeader', 'isSelected', 'isVisible',
      'isLocked', 'dynamicMove', 'dynamicSize', 'allowResize', 'allowMove', 'alt', 'canPrint'])
      if (json[key] !== undefined) custom[key] = json[key];
    if (typeof json.style === 'string') { custom.style = json.style; receiver.styleObject = null; }
    if (typeof json.name === 'string' && json.name) receiver.name(json.name, false);
    const names = (Array.isArray(json.pivotTableNames) ? json.pivotTableNames : [json.pivotTableName])
      .map(String).filter(name => name && name !== 'undefined');
    if (names.length) receiver.customProps.pivotTables = names;
    if (typeof json.columnName === 'string' && json.columnName) receiver.columnNameValue = json.columnName;
    const props = receiver.propsValue();
    for (const key of ['x', 'y', 'width', 'height']) if (typeof json[key] === 'number') props[key] = json[key];
    if (json.startRow !== undefined && json.endRow !== undefined && json.startColumn !== undefined && json.endColumn !== undefined)
      receiver._setAnchors({
        row: Number(json.startRow), col: Number(json.startColumn),
        dx: Number(json.startColumnOffset ?? 0), dy: Number(json.startRowOffset ?? 0),
        endRow: Number(json.endRow), endCol: Number(json.endColumn),
        endDx: Number(json.endColumnOffset ?? 0), endDy: Number(json.endRowOffset ?? 0),
      });
  }
