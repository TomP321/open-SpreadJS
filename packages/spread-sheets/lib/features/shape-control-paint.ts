import type { ShapeControl } from './shape-geometry.ts';
import { paintControlListBox } from './shape-control-list.ts';
import { paintControlScrollBar } from './shape-control-scrollbar.ts';

/** Renders the nine form-control object types onto the shape canvas. */
export function paintFormControlBody(
  ctx: CanvasRenderingContext2D,
  control: ShapeControl,
  caption: string,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const type = String(control.objectType ?? 'Button');
  ctx.save();
  ctx.strokeStyle = '#404040';
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 1;
  const box = 13;
  const checked =
    control.value === true || control.value === 1 || control.value === '1';
  const text = caption || '';
  const label = (tx: number): void => {
    ctx.fillStyle = '#111111';
    ctx.font = '12px Calibri, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(text, tx, y + h / 2);
  };
  switch (type) {
    case 'CheckBox':
      ctx.strokeRect(x + 2.5, y + (h - box) / 2 + 0.5, box, box);
      if (checked) {
        ctx.fillStyle = '#4472c4';
        ctx.fillRect(x + 4, y + (h - box) / 2 + 1.5, box - 3, box - 3);
      }
      label(x + 2 + box + 5);
      break;
    case 'OptionButton':
      ctx.beginPath();
      ctx.arc(x + 2 + box / 2, y + h / 2, box / 2, 0, Math.PI * 2);
      ctx.stroke();
      if (checked) {
        ctx.fillStyle = '#111111';
        ctx.beginPath();
        ctx.arc(x + 2 + box / 2, y + h / 2, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      label(x + 2 + box + 5);
      break;
    case 'Button':
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      ctx.fillStyle = '#111111';
      ctx.font = '12px Calibri, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillText(text, x + w / 2, y + h / 2 + 1);
      break;
    case 'ComboBox':
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      ctx.strokeRect(w - 16 + x + 0.5, y + 0.5, 15, h - 1);
      ctx.beginPath();
      ctx.moveTo(x + w - 12, y + h / 2 - 1.5);
      ctx.lineTo(x + w - 6, y + h / 2 - 1.5);
      ctx.lineTo(x + w - 9, y + h / 2 + 2.5);
      ctx.closePath();
      ctx.fillStyle = '#404040';
      ctx.fill();
      label(x + 4);
      break;
    case 'ListBox':
      paintControlListBox(ctx, control, text, x, y, w, h);
      break;
    case 'SpinButton':
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x + w / 2 + 0.5, y + 0.5, w / 2 - 1, h / 2 - 1);
      ctx.strokeRect(x + w / 2 + 0.5, y + h / 2 + 0.5, w / 2 - 1, h / 2 - 1);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.68, y + h * 0.27);
      ctx.lineTo(x + w * 0.82, y + h * 0.27);
      ctx.lineTo(x + w * 0.75, y + h * 0.15);
      ctx.closePath();
      ctx.moveTo(x + w * 0.68, y + h * 0.73);
      ctx.lineTo(x + w * 0.82, y + h * 0.73);
      ctx.lineTo(x + w * 0.75, y + h * 0.85);
      ctx.closePath();
      ctx.fillStyle = '#404040';
      ctx.fill();
      label(x + 3);
      break;
    case 'ScrollBar':
      paintControlScrollBar(ctx, x, y, w, h);
      break;
    case 'Label':
      ctx.fillStyle = '#f2f2f2';
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      label(x + 3);
      break;
    case 'GroupBox':
      ctx.strokeStyle = '#8f8f8f';
      ctx.strokeRect(x + 0.5, y + 10.5, w - 1, h - 11);
      if (text) {
        ctx.fillStyle = 'transparent';
        ctx.font = '12px Calibri, sans-serif';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        const tw = ctx.measureText(text).width;
        ctx.clearRect(x + 6, y, tw + 8, 12);
        ctx.fillStyle = '#111111';
        ctx.fillText(text, x + 10, y + 6);
      }
      break;
    default:
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      label(x + 3);
  }
  ctx.restore();
}
