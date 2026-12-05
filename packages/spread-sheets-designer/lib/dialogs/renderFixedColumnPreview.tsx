import type { GlobalToken } from 'antd';
import { paintCanvas } from './paint-preview-canvas.ts';

export function renderFixedColumnPreview(
  lines: string[],
  breaks: number[],
  drag: number | null,
  setDrag: (value: number | null) => void,
  onBreakClick:
    | ((position: number, remove: boolean, replace?: number[]) => void)
    | undefined,
  token: GlobalToken,
) {
  // Fixed-width ruler: click adds a break, double-click removes, drag moves.
  const charWidth = 7.2;
  const rowHeight = 17;
  const maxChars = Math.max(24, ...lines.map((line) => line.length));
  const width = Math.ceil(8 + maxChars * charWidth + 8);
  const height = 10 + lines.length * rowHeight;
  const positionAt = (clientX: number, host: DOMRect): number =>
    Math.max(1, Math.round((clientX - host.left - 8) / charWidth));
  const moveBreak = (from: number, to: number): void => {
    const unique = [
      ...new Set(
        breaks
          .map((value) => (value === from ? to : value))
          .filter((value) => value > 0),
      ),
    ].sort((a, b) => a - b);
    setDrag(to);
    onBreakClick?.(-1, false, unique);
  };
  const paintFixedPreview = (canvas: HTMLCanvasElement | null): void => {
    if (!canvas) return;
    paintCanvas(canvas, (ctx) => {
      const ink = getComputedStyle(canvas).color;
      ctx.strokeStyle = token.colorBorder;
      ctx.lineWidth = 1;
      // ruler baseline + 2-char ticks (the trial shows the same tick rhythm)
      ctx.beginPath();
      ctx.moveTo(0, 9.5);
      ctx.lineTo(width, 9.5);
      ctx.stroke();
      for (let tick = 0; tick <= Math.ceil(maxChars / 2); tick++) {
        const x = Math.round(8 + tick * 2 * charWidth) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 5);
        ctx.lineTo(x, 10);
        ctx.stroke();
      }
      ctx.strokeStyle = ink;
      for (const position of breaks) {
        const x = Math.round(8 + position * charWidth) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 10);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      ctx.font = '12px Consolas, monospace';
      ctx.fillStyle = ink;
      ctx.textBaseline = 'top';
      lines.forEach((line, index) =>
        ctx.fillText(line, 8, 10 + index * rowHeight + 2),
      );
    });
  };
  return (
    <div
      style={{ overflow: 'auto', color: token.colorText }}
      className="gc-t2c-fixed"
      data-testid="fixed-width-preview"
      onMouseDown={(event) => {
        const host = event.currentTarget.getBoundingClientRect();
        const position = positionAt(
          event.clientX + event.currentTarget.scrollLeft,
          host,
        );
        if (breaks.includes(position)) setDrag(position);
        else onBreakClick?.(position, false);
      }}
      onMouseMove={(event) => {
        if (drag === null) return;
        moveBreak(
          drag,
          positionAt(
            event.clientX + event.currentTarget.scrollLeft,
            event.currentTarget.getBoundingClientRect(),
          ),
        );
      }}
      onMouseUp={() => setDrag(null)}
      onDoubleClick={(event) => {
        const host = event.currentTarget.getBoundingClientRect();
        const position = positionAt(
          event.clientX + event.currentTarget.scrollLeft,
          host,
        );
        const hit = breaks.find((value) => Math.abs(value - position) <= 2);
        if (hit !== undefined) onBreakClick?.(hit, true);
      }}
    >
      <canvas
        ref={paintFixedPreview}
        className="gc-t2c-preview-canvas"
        data-w={width}
        data-h={height}
        style={{ width, height, display: 'block' }}
      />
    </div>
  );
}
