import type { JsonRecord } from './types.ts';
import { CT_SHAPE_TYPE } from './types.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function chartToJSON(receiver: Chart): JsonRecord {
  const state = chartState(receiver);
  const a = state._anchors();
  const name = String(state.name());
  const props = state.props;
  return {
    isLocked: props.isLocked !== false,
    canPrint: props.canPrint !== false,
    dynamicMove: props.dynamicMove !== false,
    dynamicSize: props.dynamicSize !== false,
    allowResize: props.allowResize !== false,
    allowRotate: false,
    allowMove: props.allowMove !== false,
    showHandle: true,
    alt: String(props.alt ?? ''),
    shapeData: {
      anchorType: 0,
      startPoint: { row: a.row, col: a.col, rowOffset: a.dy, colOffset: a.dx },
      endPoint: {
        row: a.endRow,
        col: a.endCol,
        rowOffset: a.endDy,
        colOffset: a.endDx,
      },
      editAs: 0,
      graphicFrame: {
        shapeType: CT_SHAPE_TYPE,
        nvGraphicFramePr: {
          // TASK 144 (battery, every chart key): the trial always serialises the empty
          // hyperlink slot on the chart frame's `cNvPr`.
          cNvPr: {
            id: state._shapeId,
            name,
            hidden: false,
            title: '',
            hlinkClick: null,
          },
          cNvGraphicFramePr: { graphicFrameLocks: { noChangeAspect: false } },
        },
        xfrm: {
          flipH: false,
          flipV: false,
          rot: 0,
          off: { x: Number(props.x), y: Number(props.y) },
          ext: { cx: Number(props.width), cy: Number(props.height) },
        },
        graphic: {
          graphicData: {
            chart: {
              chartSpace: state._space,
              useAnimation: !!state._useAnimation,
            },
          },
        },
      },
    },
    name,
    shapeType: CT_SHAPE_TYPE,
  };
}
