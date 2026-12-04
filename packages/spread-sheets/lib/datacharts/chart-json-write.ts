import { SHAPE_TYPE, clone } from './chart-default-config.ts';
import type { DataChart } from './data-chart.ts';
import { datachartState } from './datachart-state.ts';

export function writeDataChartJSON(receiver: DataChart): Record<string, unknown> {
    const state = datachartState(receiver);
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
            endPoint: { row: a.endRow, col: a.endCol, rowOffset: a.endDy, colOffset: a.endDx },
            editAs: 0,
            graphicFrame: {
                shapeType: SHAPE_TYPE,
                nvGraphicFramePr: {
                    cNvPr: { id: state._shapeId, name, hidden: state.isVisible() === false, title: '' },
                    cNvGraphicFramePr: { graphicFrameLocks: { noChangeAspect: false } },
                },
                xfrm: {
                    flipH: false, flipV: false, rot: 0,
                    off: { x: Number(props.x), y: Number(props.y) },
                    ext: { cx: Number(props.width), cy: Number(props.height) },
                },
                graphic: { graphicData: { dataChart: { chartConfig: clone(state._config) } } },
            },
        },
        name,
        shapeType: SHAPE_TYPE,
    };
}
