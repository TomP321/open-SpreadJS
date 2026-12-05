import type { ColorFn } from './fill-object-types.ts';

export function paintPattern(
  ctx: CanvasRenderingContext2D,
  back: Record<string, unknown>,
  x: number,
  y: number,
  w: number,
  h: number,
  resolve: ColorFn,
  ax: number,
  ay: number,
): void {
  const ink = resolve(String(back.patternColor ?? '#000000'));
  const base =
    typeof back.backgroundColor === 'string' && back.backgroundColor
      ? resolve(back.backgroundColor)
      : '';
  if (base) {
    ctx.fillStyle = base;
    ctx.fillRect(x, y, w, h);
  }
  const type = Math.round(Number(back.type));
  if (type === 1) {
    ctx.fillStyle = ink;
    ctx.fillRect(x, y, w, h);
    return;
  }
  const px = (xx: number, yy: number, on: boolean): void => {
    if (on) ctx.fillRect(x + xx, y + yy, 1, 1);
  };
  ctx.fillStyle = ink;
  // The trial anchors the 4px waves to the fill rect's top-left; each family carries the
  // phase measured on the trial canvas: line patterns ink mod-4 {1,2}, the
  // grid/trellis/diagonal families {2,3}, the light variants one thin row of those.
  const lineWave = (v: number): boolean => v % 4 === 1 || v % 4 === 2;
  const gridWave = (v: number): boolean => v % 4 >= 2;
  const thinLine = (v: number): boolean => v % 4 === 1;
  const thinGrid = (v: number): boolean => v % 4 === 2;
  for (let yy = 0; yy < h; yy++) {
    for (let xx = 0; xx < w; xx++) {
      const X = Math.round(x + xx - ax),
        Y = Math.round(y + yy - ay);
      let on = false;
      switch (type) {
        case 2:
          on = (X + Y) % 2 === 0;
          break; // darkGray ~50% dither
        case 3:
          on = X % 2 === 0 && Y % 2 === 0;
          break; // mediumGray ~25%
        case 4:
          on = X % 4 === 0 && Y % 4 === 0;
          break; // lightGray ~12.5%
        case 5:
          on = (X % 4 === 0 && Y % 4 === 0) || (X % 4 === 2 && Y % 4 === 2);
          break; // gray125
        case 6:
          on = X % 8 === 0 && Y % 8 === 0;
          break; // gray0625
        case 7:
          on = lineWave(Y);
          break; // darkHorizontal (measured)
        case 8:
          on = lineWave(X);
          break; // darkVertical
        case 9:
          on = (((X - Y) % 4) + 4) % 4 >= 2;
          break; // darkDown (\ bands)
        case 10:
          on = (((X + Y) % 4) + 4) % 4 >= 2;
          break; // darkUp (/ bands)
        case 11:
          on = gridWave(X) !== gridWave(Y);
          break; // darkGrid (measured XOR)
        case 12:
          on = gridWave(X) && gridWave(Y);
          break; // darkTrellis (crossings)
        case 13:
          on = thinLine(Y);
          break; // lightHorizontal
        case 14:
          on = thinLine(X);
          break; // lightVertical
        case 15:
          on = (((X - Y) % 4) + 4) % 4 === 2;
          break; // lightDown
        case 16:
          on = (((X + Y) % 4) + 4) % 4 === 2;
          break; // lightUp
        case 17:
          on = thinGrid(X) !== thinGrid(Y);
          break; // lightGrid
        case 18:
          on = thinGrid(X) && thinGrid(Y);
          break; // lightTrellis
        default:
          on = false;
      }
      px(xx, yy, on);
    }
  }
}
