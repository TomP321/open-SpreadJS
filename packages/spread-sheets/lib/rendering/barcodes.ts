import { drawBarcode } from '../features/barcode.ts';
import { barcodePaintValue } from '../features/barcode-args.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function paintBarcodes(renderer: WorkbookRenderer, ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const cell of renderer._barcodeCells) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cell.x, cell.y, cell.width, cell.height);
      ctx.clip();
      // TASK 46: the stored value is the trial's argument record; the paint record is
      // derived from it here (features/barcode-args.ts).
      const spec = barcodePaintValue(cell.value);
      if (!spec) { ctx.restore(); continue; }
      if (spec.symbology === 'QRCODE' && !String(spec.data ?? '')) {
        // The trial renders eight hash characters for an empty QR payload.
        ctx.fillStyle = resolveColor(String(spec.color ?? '#000000'));
        ctx.font = `${Math.max(8, cell.height - 6)}px Arial, sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillText('########', cell.x + 2, cell.y + cell.height / 2);
        ctx.restore();
        continue;
      }
      drawBarcode(ctx, spec, cell.x, cell.y, cell.width, cell.height, cell.width);
      ctx.restore();
    }
    ctx.restore();
}
