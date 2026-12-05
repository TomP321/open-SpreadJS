import {
  BarcodeExValue,
  ImageExValue,
  SparklineExValue,
} from '../calc/values.ts';
import { paintFormulaSparkline } from '../features/sparklines.ts';
import { workbookSparklineOf } from '../features/sparkline-ex.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { Range, Style } from '../primitives.ts';
import { isDefaultCellType } from '../features/cell-types.ts';
import {
  applyInsets,
  buttonBands,
  drawButton,
  drawDecoration,
  drawWatermark,
  layoutButtons,
  parseInsets,
  visibleButtons,
} from '../features/cell-extras.ts';
import type { Worksheet } from '../worksheet.ts';
import {
  DEFAULT_CELL_TYPE,
  type AxisSlot,
  type Rect,
} from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';
import { asRecord } from '../object-access.ts';
import { paintHooks } from './paint-hooks.ts';

export function paintContents(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  s: Worksheet,
  spans: Range[],
  alreadyPainted: (span: Range, row: AxisSlot, col: AxisSlot) => boolean,
  hasRules: boolean,
  hasComments: boolean,
  hasValidations: boolean,
): void {
  for (const row of renderer.rows)
    for (const col of renderer.cols) {
      const span = spans.find((span) => span.contains(row.index, col.index));
      if (span && alreadyPainted(span, row, col)) continue;
      const r = span?.row ?? row.index,
        c = span?.col ?? col.index;
      const rect = span
        ? renderer.rangeRect(span, row, col)
        : {
            x: col.position,
            y: row.position,
            width: col.size,
            height: row.size,
          };
      renderer.clipCell(ctx, row, col, () => {
        // Gantt sheets paint real Dates on their date columns (formatter text + `#####` overflow).
        const style = renderer.style(r, c);
        const value =
          '_renderValue' in s
            ? paintHooks(s)._renderValue(r, c)
            : s.getValue(r, c);
        // cellPadding insets the content box; cell buttons then claim the remaining edges.
        const content = applyInsets(
          rect,
          parseInsets(style.cellPadding),
          renderer.zoom,
        );
        const isEditing = !span && !!renderer.interaction?.editingAt(r, c);
        const buttons =
          Array.isArray(style.cellButtons) && style.cellButtons.length
            ? visibleButtons(asRecord(style), {
                active:
                  !span &&
                  s.getActiveRowIndex() === r &&
                  s.getActiveColumnIndex() === c,
                editing: isEditing,
              })
            : [];
        const laid = buttons.length
          ? layoutButtons(buttons, content, renderer.font(style), renderer.zoom)
          : [];
        const bands = laid.length ? buttonBands(laid) : { left: 0, right: 0 };
        const textRect: Rect = laid.length
          ? {
              x: content.x + bands.left,
              y: content.y,
              width: Math.max(0, content.width - bands.left - bands.right),
              height: content.height,
            }
          : content;
        const visual = hasRules
          ? s.conditionalFormats._visualFor(r, c, value)
          : null;
        if (visual?.backColor) {
          ctx.fillStyle = resolveColor(visual.backColor);
          ctx.fillRect(rect.x, rect.y, rect.width - 1, rect.height - 1);
        }
        if (visual?.bar) renderer.drawDataBar(ctx, rect, visual.bar);
        s.getSparkline(r, c)?.paintSparkline(
          ctx,
          rect.x,
          rect.y,
          rect.width,
          rect.height,
        );
        if (value instanceof SparklineExValue) {
          const owner = workbookSparklineOf(s, value.name);
          if (owner)
            owner.paint(
              ctx,
              value.value,
              rect.x,
              rect.y,
              rect.width,
              rect.height,
            );
          else
            paintFormulaSparkline(
              ctx,
              value,
              rect.x,
              rect.y,
              rect.width,
              rect.height,
              s,
            );
        }
        if (value instanceof BarcodeExValue) {
          renderer._barcodeCells.push({
            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
            value,
          });
          return;
        }
        if (value instanceof ImageExValue) {
          renderer._paintImageValue(
            ctx,
            value,
            rect.x,
            rect.y,
            rect.width,
            rect.height,
          );
          return;
        }
        const cellType = style.cellType
          ? s.getCellType(r, c)
          : DEFAULT_CELL_TYPE;
        const custom =
          cellType && !isDefaultCellType(cellType) && cellType !== null;
        // getHyperlink exposes unknown; the renderer reads the established optional link fields.
        const hyperlink = s.getHyperlink(r, c) as {
          linkColor?: string;
          visitedLinkColor?: string;
          drawUnderline?: boolean;
        } | null;
        let iconWidth = 0;
        if (visual?.icon) iconWidth = renderer.drawIcon(ctx, visual.icon, rect);
        if (custom) {
          // Custom cell types expose paint through the extension contract, not the base unknown type.
          (
            cellType as {
              paint: (
                ctx: CanvasRenderingContext2D,
                value: unknown,
                x: number,
                y: number,
                w: number,
                h: number,
                style: Style,
                context: unknown,
                ...rest: unknown[]
              ) => void;
            }
          ).paint(
            ctx,
            value,
            textRect.x,
            textRect.y,
            textRect.width,
            textRect.height,
            style,
            { sheet: s, row: r, col: c, cellStyle: style, hyperlink },
          );
        } else if (
          value != null ||
          (s.options.showFormulas && s.getFormula(r, c))
        ) {
          switch (true) {
            case !!(visual?.icon?.iconOnly || visual?.bar?.barOnly):
              // Icon-only rules and `showBarOnly` data bars suppress the cell text.
              break;
            case !!iconWidth:
              renderer.drawText(
                ctx,
                r,
                c,
                value,
                style,
                {
                  ...textRect,
                  x: textRect.x + iconWidth + 2,
                  width: Math.max(0, textRect.width - iconWidth - 2),
                },
                false,
              );
              break;
            case !!(hyperlink && s._isFreshHyperlink(r, c)):
              renderer.drawHyperlinkText(
                ctx,
                r,
                c,
                value,
                style,
                textRect,
                hyperlink,
              );
              break;
            default:
              renderer.drawText(ctx, r, c, value, style, textRect, !span);
          }
        }
        if (style.watermark)
          drawWatermark(
            ctx,
            asRecord(style),
            content,
            renderer.zoom,
            value != null,
            renderer.font(style),
          );
        if (!span) {
          if (hasComments) renderer.drawCommentIndicator(ctx, r, c, rect);
          if (hasValidations) renderer.drawValidationUI(ctx, r, c, value, rect);
        }
        renderer.drawBorders(ctx, r, c, style, rect, span);
        if (style.decoration)
          drawDecoration(ctx, asRecord(style), rect, renderer.zoom, () =>
            renderer.schedule(),
          );
        for (const item of laid)
          drawButton(
            ctx,
            item,
            renderer.font(style),
            renderer.zoom,
            !!renderer.hoverButton &&
              renderer.hoverButton.row === r &&
              renderer.hoverButton.col === c &&
              renderer.hoverButton.index === item.button.index,
          );
      });
      renderer.metrics.paintedCells++;
    }
}
