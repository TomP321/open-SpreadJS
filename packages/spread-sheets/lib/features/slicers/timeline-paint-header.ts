import type { SlicerStyle } from './styles.ts';
import type { PivotTableTimelineSlicer } from './pivot-slicer.ts';
import { isTimelineFiltered } from './timeline-layout.ts';
import type { TimelineLayout } from './timeline-layout.ts';
import { parts } from './timeline-paint-style.ts';
import { fillStyle, canvasFont } from './paint.ts';
import {
  HEADER_HEIGHT,
  SIDE_MARGIN,
  SELECTION_ROW_Y,
  SELECTION_ROW_HEIGHT,
} from './timeline-geometry.ts';

/** Own funnel glyph (trial draws one icon at the header's right edge). */
function drawFunnel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  active: boolean,
): void {
  ctx.save();
  ctx.strokeStyle = active ? '#4472c4' : '#7f7f7f';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 3);
  ctx.lineTo(x + 14, y + 3);
  ctx.lineTo(x + 9, y + 9);
  ctx.lineTo(x + 9, y + 14);
  ctx.lineTo(x + 7, y + 12);
  ctx.lineTo(x + 7, y + 9);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

export function paintTimelineHeader(
  ctx: CanvasRenderingContext2D,
  style: SlicerStyle,
  slicer: PivotTableTimelineSlicer,
  layout: TimelineLayout,
  zoom: number,
  width: number,
): void {
  if (layout.showHeader) {
    const header = parts(style, 'headerStyle', zoom);
    ctx.fillStyle = fillStyle(ctx, header.back, {
      x: 0,
      y: 0,
      width,
      height: HEADER_HEIGHT,
    });
    ctx.fillRect(0, 0, width, HEADER_HEIGHT);
    ctx.strokeStyle = '#d9d9d9';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(1, HEADER_HEIGHT - 0.5);
    ctx.lineTo(width - 1, HEADER_HEIGHT - 0.5);
    ctx.stroke();
    ctx.fillStyle = header.fore || '#000000';
    ctx.font = `bold ${canvasFont({ font: '11pt Calibri' }, zoom)}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(
      String(slicer.captionName() ?? ''),
      SIDE_MARGIN + 1,
      HEADER_HEIGHT / 2,
    );
    drawFunnel(
      ctx,
      layout.clearIcon.x,
      layout.clearIcon.y,
      isTimelineFiltered(slicer),
    );
  }
  if (layout.showSelectionLabel || layout.showLevels) {
    const label = parts(style, 'selectionLabelStyle', zoom);
    ctx.font = canvasFont({ font: '10pt Calibri' }, zoom);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = label.fore || '#4472c4';
    if (layout.showSelectionLabel)
      ctx.fillText(
        layout.selectionLabel.text,
        layout.selectionLabel.x,
        SELECTION_ROW_Y + SELECTION_ROW_HEIGHT / 2,
      );
    if (layout.showLevels) {
      ctx.textAlign = 'right';
      ctx.fillText(
        layout.levelLabel.text,
        layout.levelLabel.right - 10,
        SELECTION_ROW_Y + SELECTION_ROW_HEIGHT / 2,
      );
      // Own "open level menu" triangle behind the level name.
      ctx.beginPath();
      ctx.moveTo(
        layout.levelLabel.right - 6,
        SELECTION_ROW_Y + SELECTION_ROW_HEIGHT / 2 - 2,
      );
      ctx.lineTo(
        layout.levelLabel.right + 2,
        SELECTION_ROW_Y + SELECTION_ROW_HEIGHT / 2 - 2,
      );
      ctx.lineTo(
        layout.levelLabel.right - 2,
        SELECTION_ROW_Y + SELECTION_ROW_HEIGHT / 2 + 4,
      );
      ctx.closePath();
      ctx.fill();
    }
  }
}
