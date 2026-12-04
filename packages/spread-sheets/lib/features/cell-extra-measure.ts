let measureCanvas: HTMLCanvasElement | null = null;
export function measure(text: string, font: string): number {
  if (!text) return 0;
  if (typeof document === 'undefined') return text.length * 7;
  measureCanvas ??= document.createElement('canvas');
  const ctx = measureCanvas.getContext('2d');
  if (!ctx) return text.length * 7;
  ctx.font = font;
  return ctx.measureText(text).width;
}
