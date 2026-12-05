import { Style, canvasFont } from '../primitives.ts';

export function cellAutoFitHeight(
  text: string,
  cellStyle: Style,
  zoomFactor: number,
): number {
  const size = Number(
    (canvasFont(cellStyle).match(/([\d.]+)px/) ?? [0, 14.6667])[1],
  );
  return Math.max(1, text.split('\n').length) * size * 1.2 * zoomFactor + 2;
}

export function cellAutoFitWidth(
  text: string,
  cellStyle: Style,
  zoomFactor: number,
): number {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return text.length * 7 * zoomFactor;
  context.font = canvasFont(cellStyle);
  return context.measureText(text).width * zoomFactor + 8;
}
