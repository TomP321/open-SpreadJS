/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 111: the core paints the trial's object backColors (Fill dialog > Pattern and
 * Fill Effect > gradient). Geometry probes (pixel-sampled on the trial): darkGrid is a
 * 4px-period XOR of 2px square waves anchored at the fill rect's top-left, darkHorizontal
 * is a 2-on/2-off row wave, solid fills the cell. Gradients: degree uses the CSS angle
 * semantics (90 = left→right, 0 = bottom→top, probed) and type 'path' is radial from the
 * focal point (From corner 0/0, From center 0.5/0.5). */
import { describe, expect, it } from 'vitest';
import { isFillObject, paintFillObject } from '../lib/fill-objects.ts';

interface Call {
  op: string;
  args: unknown[];
}

function fakeCtx(): { ctx: any; calls: Call[]; ink: Set<string> } {
  const calls: Call[] = [];
  const ink = new Set<string>();
  const ctx: any = {
    fillStyle: '',
    createLinearGradient(...a: number[]) {
      calls.push({ op: 'linear', args: a });
      return {
        addColorStop: (p: number, c: string) =>
          calls.push({ op: 'stop', args: [p, c] }),
      };
    },
    createRadialGradient(...a: number[]) {
      calls.push({ op: 'radial', args: a });
      return {
        addColorStop: (p: number, c: string) =>
          calls.push({ op: 'stop', args: [p, c] }),
      };
    },
    fillRect(x: number, y: number, w: number, h: number) {
      calls.push({ op: 'fillRect', args: [x, y, w, h] });
      if (typeof ctx.fillStyle === 'string' && ctx.fillStyle === '#000')
        for (let yy = 0; yy < h; yy++)
          for (let xx = 0; xx < w; xx++) ink.add(`${x + xx},${y + yy}`);
    },
  };
  return { ctx, calls, ink };
}

const resolve = (name: string): string =>
  name === 'Accent 1' ? '#5b9bd5' : name;

describe('isFillObject', () => {
  it('detects object backColors only', () => {
    expect(isFillObject('#FF0000')).toBe(false);
    expect(isFillObject(undefined)).toBe(false);
    expect(isFillObject({ degree: 90, stops: [] })).toBe(true);
  });
});

describe('pattern painting (PatternType objects)', () => {
  it('solid fills the whole rect with the pattern color', () => {
    const { ctx, ink } = fakeCtx();
    paintFillObject(
      ctx,
      { type: 1, patternColor: 'Accent 1', backgroundColor: '#ffffff' },
      0,
      0,
      4,
      4,
      (n) => (n === 'Accent 1' ? '#000' : n),
    );
    expect(ink.size).toBe(16);
  });

  it('darkGrid is the 4px XOR of 2px waves anchored at the rect origin (trial geometry)', () => {
    const { ctx, ink } = fakeCtx();
    paintFillObject(
      ctx,
      { type: 11, patternColor: '#000', backgroundColor: '#FF0000' },
      0,
      0,
      8,
      4,
      resolve,
    );
    // Trial-local geometry: rows 0,1 ink x∈{2,3,6,7}; rows 2,3 ink x∈{0,1,4,5}
    expect(
      ink.has('2,0') && ink.has('3,0') && ink.has('6,0') && ink.has('7,0'),
    ).toBe(true);
    expect(ink.has('0,0') || ink.has('1,0') || ink.has('4,0')).toBe(false);
    expect(
      ink.has('0,2') && ink.has('1,2') && ink.has('4,2') && ink.has('5,2'),
    ).toBe(true);
    expect(ink.has('2,2') || ink.has('3,2')).toBe(false);
  });

  it('darkHorizontal paints 2-on/2-off rows (trial geometry)', () => {
    const { ctx, ink } = fakeCtx();
    paintFillObject(
      ctx,
      { type: 7, patternColor: '#000', backgroundColor: '#FFFFFF' },
      0,
      0,
      4,
      6,
      resolve,
    );
    const rows = [0, 1, 2, 3, 4, 5].map(
      (y) => [...ink].filter((p) => p.endsWith(',' + y)).length,
    );
    expect(rows).toEqual([0, 4, 4, 0, 0, 4]);
  });
});

describe('gradient painting', () => {
  it('degree 90 runs left→right across the cell (trial CSS semantics)', () => {
    const { ctx, calls } = fakeCtx();
    paintFillObject(
      ctx,
      {
        degree: 90,
        stops: [
          { color: '#ffffff', position: 0 },
          { color: '#5B9BD5', position: 1 },
        ],
      },
      0,
      0,
      60,
      20,
      resolve,
    );
    const linear = calls.find((c) => c.op === 'linear');
    expect(linear).toBeTruthy();
    expect(Math.round(linear!.args[0] as number)).toBe(0);
    expect(Math.abs((linear!.args[1] as number) - 10)).toBeLessThan(1e-4);
    expect(Math.round(linear!.args[2] as number)).toBe(60);
    expect(Math.abs((linear!.args[3] as number) - 10)).toBeLessThan(1e-4);
    expect(calls.filter((c) => c.op === 'stop').map((c) => c.args[1])).toEqual([
      '#ffffff',
      '#5B9BD5',
    ]);
  });

  it('degree 0 runs bottom→top', () => {
    const { ctx, calls } = fakeCtx();
    paintFillObject(
      ctx,
      {
        degree: 0,
        stops: [
          { color: '#ffffff', position: 0 },
          { color: '#5B9BD5', position: 1 },
        ],
      },
      0,
      0,
      60,
      20,
      resolve,
    );
    expect(calls.find((c) => c.op === 'linear')!.args).toEqual([30, 20, 30, 0]);
  });

  it('type path focuses the radial gradient at the stored point (corner vs center)', () => {
    const { ctx, calls } = fakeCtx();
    paintFillObject(
      ctx,
      {
        type: 'path',
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        stops: [
          { color: '#ffffff', position: 0 },
          { color: '#000000', position: 1 },
        ],
      },
      0,
      0,
      40,
      40,
      resolve,
    );
    expect(calls.find((c) => c.op === 'radial')!.args).toEqual([
      0,
      0,
      0,
      0,
      0,
      40 * Math.SQRT2,
    ]);
    const { ctx: ctx2, calls: calls2 } = fakeCtx();
    paintFillObject(
      ctx2,
      {
        type: 'path',
        left: 0.5,
        top: 0.5,
        right: 0.5,
        bottom: 0.5,
        stops: [
          { color: '#ffffff', position: 0 },
          { color: '#000000', position: 1 },
        ],
      },
      0,
      0,
      40,
      40,
      resolve,
    );
    expect(calls2.find((c) => c.op === 'radial')!.args).toEqual([
      20,
      20,
      0,
      20,
      20,
      Math.sqrt(800),
    ]);
  });
});
