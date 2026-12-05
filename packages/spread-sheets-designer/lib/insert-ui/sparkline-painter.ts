import { paintSparklineFrame } from './sparkline-frame.ts';

export const sparklinePainter =
  (kind: string) =>
  (ctx: CanvasRenderingContext2D, w: number, h: number): void => {
    const P = (fx: number, fy: number): [number, number] => [fx * w, fy * h];
    const line = (
      pts: [number, number][],
      color: string,
      width = 1.5,
    ): void => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };
    const bars = (
      values: number[],
      color: string,
      horizontal = false,
    ): void => {
      ctx.fillStyle = color;
      values.forEach((v, i) => {
        if (horizontal)
          ctx.fillRect(
            w * 0.15,
            h * (0.15 + i * 0.16),
            Math.abs(v) * w * 0.7,
            h * 0.1,
          );
        else
          ctx.fillRect(
            w * (0.12 + i * 0.2),
            h - Math.abs(v) * h * 0.8 - h * 0.12,
            w * 0.12,
            Math.abs(v) * h * 0.8,
          );
      });
    };
    paintSparklineFrame(kind, ctx, w, h);
    switch (kind) {
      case 'line':
        line(
          [
            P(0.05, 0.7),
            P(0.3, 0.35),
            P(0.55, 0.55),
            P(0.8, 0.2),
            P(0.95, 0.4),
          ],
          '#4472c4',
        );
        break;
      case 'area': {
        ctx.fillStyle = '#7da7e0';
        ctx.beginPath();
        ctx.moveTo(...P(0.05, 0.9));
        ctx.lineTo(...P(0.3, 0.5));
        ctx.lineTo(...P(0.55, 0.65));
        ctx.lineTo(...P(0.8, 0.3));
        ctx.lineTo(...P(0.95, 0.5));
        ctx.lineTo(...P(0.95, 0.9));
        ctx.closePath();
        ctx.fill();
        line(
          [
            P(0.05, 0.9),
            P(0.3, 0.5),
            P(0.55, 0.65),
            P(0.8, 0.3),
            P(0.95, 0.5),
            P(0.95, 0.9),
          ],
          '#2f5597',
          1,
        );
        break;
      }
      case 'column':
        bars([0.5, 0.9, 0.35], '#4472c4');
        break;
      case 'winloss':
        bars([0.5, 0.8, 0.6], '#c00000');
        ctx.fillStyle = '#00b050';
        ctx.fillRect(w * 0.32, h * 0.55, w * 0.12, h * 0.3);
        break;
      case 'stacked':
        bars([0.4, 0.8, 0.3], '#ed7d31');
        ctx.fillStyle = '#a5a5a5';
        ctx.fillRect(w * 0.12, h * 0.35, w * 0.12, h * 0.2);
        ctx.fillRect(w * 0.52, h * 0.15, w * 0.12, h * 0.3);
        break;
      case 'cascade':
        ctx.fillStyle = '#5b9bd5';
        ctx.fillRect(w * 0.1, h * 0.65, w * 0.16, h * 0.25);
        ctx.fillStyle = '#ed7d31';
        ctx.fillRect(w * 0.42, h * 0.4, w * 0.16, h * 0.25);
        ctx.fillStyle = '#5b9bd5';
        ctx.fillRect(w * 0.74, h * 0.2, w * 0.16, h * 0.2);
        break;
      case 'pareto':
        bars([0.85, 0.6, 0.4, 0.25], '#4472c4');
        line(
          [P(0.1, 0.15), P(0.35, 0.35), P(0.6, 0.55), P(0.85, 0.8)],
          '#ed7d31',
          1,
        );
        break;
      case 'hbar':
        bars([0.9, 0.6], '#ed7d31', true);
        break;
      case 'vbar':
        bars([0.8, 0.5], '#4472c4');
        break;
      case 'histogram': {
        ctx.fillStyle = '#4472c4';
        [0.3, 0.6, 0.9, 0.5, 0.25].forEach((v, i) =>
          ctx.fillRect(
            w * 0.08 + i * w * 0.17,
            h - v * h * 0.8,
            w * 0.16,
            v * h * 0.8,
          ),
        );
        break;
      }
      case 'pie': {
        const cx = w / 2,
          cy = h / 2,
          r = Math.min(w, h) * 0.4;
        [
          ['#4472c4', 0, 1.4],
          ['#ed7d31', 1.4, 2.4],
          ['#a5a5a5', 2.4, 3.1],
          ['#f2f2f2', 3.1, 6.28],
        ].forEach(([color, a0, a1]) => {
          ctx.fillStyle = String(color);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, r, Number(a0), Number(a1));
          ctx.closePath();
          ctx.fill();
        });
        break;
      }
      case 'scatter': {
        ctx.fillStyle = '#4472c4';
        [
          [0.2, 0.7],
          [0.35, 0.4],
          [0.5, 0.6],
          [0.7, 0.25],
          [0.85, 0.5],
        ].forEach(([fx, fy]) => {
          ctx.beginPath();
          ctx.arc(fx * w, fy * h, 1.8, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case 'spread': {
        ctx.fillStyle = '#ed7d31';
        [
          [0.2, 0.6],
          [0.4, 0.4],
          [0.6, 0.6],
          [0.8, 0.4],
        ].forEach(([fx, fy]) => {
          ctx.beginPath();
          ctx.moveTo(fx * w, fy * h - 3);
          ctx.lineTo(fx * w + 3, fy * h);
          ctx.lineTo(fx * w, fy * h + 3);
          ctx.lineTo(fx * w - 3, fy * h);
          ctx.closePath();
          ctx.fill();
        });
        break;
      }
      case 'month':
      case 'year': {
        // Trial thumb: a tiny month/year calendar grid (own drawing), letter in the first cell.
        const gx = w * 0.18,
          gy = h * 0.14,
          gw = w * 0.64,
          gh = h * 0.7;
        ctx.strokeStyle = '#4472c4';
        ctx.lineWidth = 1;
        ctx.strokeRect(gx + 0.5, gy + 0.5, gw, gh);
        ctx.strokeStyle = '#9dc3e6';
        for (let r = 1; r < 3; r++) {
          ctx.beginPath();
          ctx.moveTo(gx, gy + (gh / 3) * r);
          ctx.lineTo(gx + gw, gy + (gh / 3) * r);
          ctx.stroke();
        }
        for (let c = 1; c < 3; c++) {
          ctx.beginPath();
          ctx.moveTo(gx + (gw / 3) * c, gy);
          ctx.lineTo(gx + (gw / 3) * c, gy + gh);
          ctx.stroke();
        }
        ctx.fillStyle = '#4472c4';
        ctx.font = `bold ${Math.round(h * 0.24)}px Calibri, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          kind === 'month' ? 'M' : 'Y',
          gx + gw / 6,
          gy + gh / 6 + 0.5,
        );
        break;
      }
      case 'boxplot': {
        ctx.strokeStyle = '#2f5597';
        ctx.lineWidth = 1;
        ctx.strokeRect(w * 0.3, h * 0.3, w * 0.4, h * 0.4);
        line(
          [P(0.5, 0.1), P(0.5, 0.3), P(0.5, 0.7), P(0.5, 0.9)],
          '#2f5597',
          1,
        );
        break;
      }
      case 'bullet':
        ctx.fillStyle = '#4472c4';
        ctx.fillRect(w * 0.1, h * 0.4, w * 0.6, h * 0.2);
        ctx.strokeStyle = '#000';
        ctx.beginPath();
        ctx.moveTo(w * 0.75, h * 0.25);
        ctx.lineTo(w * 0.75, h * 0.75);
        ctx.stroke();
        break;
      case 'variance':
      case 'lollipop-variance': {
        ctx.strokeStyle = '#4472c4';
        ctx.fillStyle = '#4472c4';
        [
          [0.25, 0.6],
          [0.5, 0.3],
          [0.75, 0.65],
        ].forEach(([fx, fy]) => {
          ctx.beginPath();
          ctx.moveTo(fx * w, h * 0.75);
          ctx.lineTo(fx * w, fy * h);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(fx * w, fy * h, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case 'rangeblock':
        ctx.fillStyle = '#a5c8ea';
        [0.2, 0.45, 0.7].forEach((fx, i) => {
          ctx.fillStyle = ['#d6e4f7', '#9dc3e6', '#2f5597'][i];
          ctx.fillRect(fx * w, h * 0.25, w * 0.18, h * 0.5);
        });
        break;
      case 'gaugeKPI': {
        ctx.strokeStyle = '#4472c4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.7, Math.min(w, h) * 0.4, Math.PI, Math.PI * 2);
        ctx.stroke();
        line([P(0.5, 0.7), P(0.68, 0.32)], '#c00000', 1.5);
        break;
      }
      case 'image': {
        ctx.fillStyle = '#8faadc';
        ctx.fillRect(3, 4, w - 6, h - 8);
        ctx.fillStyle = '#ffe699';
        ctx.beginPath();
        ctx.arc(w * 0.32, h * 0.38, 2.4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'progress':
        ctx.fillStyle = '#d9d9d9';
        ctx.beginPath();
        ctx.arc(
          w / 2,
          h / 2,
          Math.min(w, h) * 0.35,
          0.5 * Math.PI,
          2.5 * Math.PI,
        );
        ctx.fill();
        ctx.strokeStyle = '#4472c4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          w / 2,
          h / 2,
          Math.min(w, h) * 0.35,
          1.35 * Math.PI,
          2.5 * Math.PI,
        );
        ctx.stroke();
        break;
      default:
        line([P(0.1, 0.7), P(0.4, 0.4), P(0.7, 0.55), P(0.9, 0.25)], '#4472c4');
    }
  };
