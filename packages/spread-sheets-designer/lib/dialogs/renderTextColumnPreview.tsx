import type { GlobalToken } from 'antd';
import type { TextColumnFormat } from '../data-engine.ts';
import { paintCanvas } from './paint-preview-canvas.ts';

export function renderTextColumnPreview(
  fields: string[][] | null,
  formats: TextColumnFormat[] | undefined,
  selectedColumn: number | undefined,
  onColumnClick: ((index: number) => void) | undefined,
  token: GlobalToken,
) {
  const grid = fields ?? [];
  const width = grid.reduce((max, row) => Math.max(max, row.length), 0);
  const texts = (
    formats
      ? [
          Array.from({ length: width }, (_, index) =>
            formatName(
              formats[index] ?? { format: 'General', dateType: 'MDY' },
            ),
          ),
        ]
      : []
  ).concat(grid);
  const height = texts.length * 17;
  const paintGridPreview = (canvas: HTMLCanvasElement | null): void => {
    if (!canvas) return;
    const measurement = canvas.getContext('2d');
    if (!measurement) return;
    measurement.font = '12px Calibri, sans-serif';
    const columnWidths = Array.from({ length: width }, (_, column) => {
      const textWidth = Math.max(
        ...texts.map(
          (row) => measurement.measureText(String(row[column] ?? '')).width,
        ),
        0,
      );
      return Math.max(90, Math.ceil(textWidth) + 10);
    });
    const total = columnWidths.reduce(
      (sum, columnWidth) => sum + columnWidth,
      0,
    );
    canvas.style.minWidth = `${total}px`;
    paintCanvas(canvas, (ctx) => {
      const ink = getComputedStyle(canvas).color;
      ctx.font = '12px Calibri, sans-serif';
      texts.forEach((row, rowIndex) => {
        const head = rowIndex === 0 && !!formats;
        let x = 0;
        for (let column = 0; column < width; column++) {
          const cellWidth = columnWidths[column];
          if (head) {
            ctx.fillStyle =
              selectedColumn === column
                ? token.colorPrimary
                : token.colorBgContainer;
            ctx.fillRect(x, rowIndex * 17, cellWidth, 17);
          }
          ctx.strokeStyle = token.colorBorderSecondary;
          ctx.strokeRect(x + 0.5, rowIndex * 17 + 0.5, cellWidth - 1, 16);
          ctx.fillStyle =
            head && selectedColumn === column ? token.colorTextLightSolid : ink;
          ctx.textBaseline = 'top';
          ctx.save();
          ctx.beginPath();
          ctx.rect(x + 1, rowIndex * 17 + 1, cellWidth - 2, 15);
          ctx.clip();
          ctx.fillText(String(row[column] ?? ''), x + 5, rowIndex * 17 + 2);
          ctx.restore();
          x += cellWidth;
        }
      });
    });
  };
  return (
    <div
      style={{ overflow: 'auto', color: token.colorText }}
      className="gc-t2c-grid"
    >
      <canvas
        ref={paintGridPreview}
        className="gc-t2c-preview-canvas"
        data-w="100%"
        data-h={height}
        style={{
          width: '100%',
          height,
          display: 'block',
          cursor: onColumnClick ? 'pointer' : undefined,
        }}
        onMouseDown={(event) => {
          if (!onColumnClick) return;
          const canvas = event.currentTarget;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.font = '12px Calibri, sans-serif';
          const columnWidths = Array.from({ length: width }, (_, column) => {
            const textWidth = Math.max(
              ...texts.map(
                (row) => ctx.measureText(String(row[column] ?? '')).width,
              ),
              0,
            );
            return Math.max(90, Math.ceil(textWidth) + 10);
          });
          const x = event.clientX - canvas.getBoundingClientRect().left;
          let acc = 0;
          for (let column = 0; column < width; column++) {
            acc += columnWidths[column];
            if (x < acc) {
              onColumnClick(column);
              return;
            }
          }
        }}
      />
    </div>
  );
}

function formatName(format: TextColumnFormat): string {
  if (format.format === 'Skip') return 'Do Not Import';
  return format.format;
}
