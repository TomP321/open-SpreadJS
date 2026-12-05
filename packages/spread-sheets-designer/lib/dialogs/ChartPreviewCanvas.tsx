import { type FC, useCallback } from 'react';
import { theme } from 'antd';
import type { ChartTileKind } from './chart-type-catalog.ts';

/** The body of the TASK 109 Insert Chart dialog: icon category list, tile row, caption,
 *  the two live preview boxes and (Combo) the Custom Combination editor. */
/** TASK 146 (table-chart/insertChart): the trial renders the two preview charts on a canvas —
 * fixed DEMO series (blue/orange/grey, 4 categories), "Chart Title" + "Series1..3" lettering drawn
 * as pixels. Same here (our own drawing code, no bitmaps): the labels are canvas text so the DOM
 * stays label-free, exactly like the trial. */
const CHART_PREVIEW_DEMO: number[][] = [
  [100, 60, 80, 70],
  [80, 90, 60, 40],
  [40, 30, 20, 95],
];
interface ChartPreviewCanvasProps {
  kind: ChartTileKind;
}

export const ChartPreviewCanvas: FC<ChartPreviewCanvasProps> = ({ kind }) => {
  const { token } = theme.useToken();
  const paintPreview = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      const ctx2d = canvas?.getContext('2d');
      if (!ctx2d) return;
      const w = 190,
        h = 114;
      const plot = { x: 29, y: 20, width: 148, height: 66 };
      const bottom = plot.y + plot.height;
      const axis = token.colorTextSecondary;
      ctx2d.clearRect(0, 0, w, h);
      ctx2d.fillStyle = axis;
      ctx2d.font = `9px ${token.fontFamily}`;
      ctx2d.textAlign = 'center';
      ctx2d.fillText('Chart Title', w / 2, 14);
      const max = 100;
      ctx2d.textAlign = 'right';
      ctx2d.font = `7px ${token.fontFamily}`;
      [1, 2 / 3, 1 / 3, 0].forEach((f, index) =>
        ctx2d.fillText(
          String(Math.round(max * f)),
          plot.x - 4,
          plot.y + (plot.height * index) / 3 + 3,
        ),
      );
      ctx2d.strokeStyle = token.colorBorderSecondary;
      for (let i = 0; i < 3; i++) {
        ctx2d.beginPath();
        ctx2d.moveTo(plot.x, plot.y + (plot.height * i) / 3);
        ctx2d.lineTo(plot.x + plot.width, plot.y + (plot.height * i) / 3);
        ctx2d.stroke();
      }
      ctx2d.strokeStyle = axis;
      ctx2d.beginPath();
      ctx2d.moveTo(plot.x, plot.y);
      ctx2d.lineTo(plot.x, bottom);
      ctx2d.lineTo(plot.x + plot.width, bottom);
      ctx2d.stroke();
      const round = kind === 'pie' || kind === 'doughnut';
      if (round) {
        ctx2d.fillStyle = '#4f81bd';
        ctx2d.beginPath();
        ctx2d.arc(
          plot.x + plot.width / 2,
          plot.y + plot.height / 2,
          30,
          0,
          Math.PI * 2,
        );
        ctx2d.fill();
        ctx2d.fillStyle = '#f2f2f2';
        ctx2d.strokeStyle = axis;
        ctx2d.beginPath();
        ctx2d.moveTo(plot.x + plot.width / 2, plot.y + plot.height / 2);
        ctx2d.lineTo(plot.x + plot.width / 2, plot.y + plot.height / 2 - 30);
        ctx2d.arc(
          plot.x + plot.width / 2,
          plot.y + plot.height / 2,
          30,
          -Math.PI / 2,
          -Math.PI / 6,
        );
        ctx2d.closePath();
        ctx2d.fill();
        ctx2d.stroke();
        if (kind === 'doughnut') {
          ctx2d.fillStyle = token.colorBgContainer;
          ctx2d.beginPath();
          ctx2d.arc(
            plot.x + plot.width / 2,
            plot.y + plot.height / 2,
            13,
            0,
            Math.PI * 2,
          );
          ctx2d.fill();
        }
      } else {
        const n = CHART_PREVIEW_DEMO[0].length;
        const slot = plot.width / n;
        const seriesColors = ['#4f81bd', '#f08b3a', '#a6a6a6'];
        const bar = Math.min(15, Math.max(6, Math.floor(slot * 0.28)));
        CHART_PREVIEW_DEMO.forEach((series, s) => {
          ctx2d.fillStyle = seriesColors[s % seriesColors.length];
          series.forEach((value, index) => {
            const barH = Math.max(2, Math.round((value / max) * plot.height));
            const x = Math.round(
              plot.x + slot * index + slot / 2 - (bar * 1.5) / 2 + bar * s,
            );
            ctx2d.fillRect(x, bottom - barH, bar, barH);
          });
        });
        ctx2d.fillStyle = axis;
        ctx2d.textAlign = 'center';
        for (let i = 0; i < n; i++)
          ctx2d.fillText(
            String(i + 1),
            plot.x + slot * i + slot / 2,
            bottom + 10,
          );
        const legend = ['Series1', 'Series2', 'Series3'];
        ctx2d.textAlign = 'left';
        legend.forEach((name, s) => {
          const x = plot.x + 18 + s * 42;
          ctx2d.fillStyle = seriesColors[s];
          ctx2d.fillRect(x, h - 10, 8, 4);
          ctx2d.fillStyle = axis;
          ctx2d.fillText(name, x + 10, h - 6);
        });
      }
    },
    [
      kind,
      token.colorTextSecondary,
      token.fontFamily,
      token.colorBorderSecondary,
      token.colorBgContainer,
    ],
  );
  return (
    <canvas
      ref={paintPreview}
      className="gc-insert-chart-preview-canvas"
      width={190}
      height={114}
      aria-hidden="true"
      style={{
        display: 'block',
        width: '100%',
        height: 'auto',
        background: token.colorBgContainer,
      }}
    />
  );
};
