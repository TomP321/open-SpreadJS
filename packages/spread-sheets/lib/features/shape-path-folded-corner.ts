import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';

export function foldedCorner(g: GeomCtx): void {
  const f = 0.28;
  // The trial folds the LOWER right corner up: the cut edge runs (1,1-f)-(1-f,1)
  // and the lifted flap sits inside that corner.
  polygon(g, [
    [0, 0],
    [1, 0],
    [1, 1 - f],
    [1 - f, 1],
    [0, 1],
  ]);
  polygon(g, [
    [1, 1 - f],
    [1 - f, 1 - f],
    [1 - f, 1],
  ]);
}

/** Corner/Square Tabs: the trial paints only the four corner tabs of these shapes. */
export function cornerTabs(g: GeomCtx, square: number): void {
  const t = 0.3;
  const tri: [number, number][][] = [
    [
      [0, 0],
      [t, 0],
      [0, t],
    ],
    [
      [1, 0],
      [1, t],
      [1 - t, 0],
    ],
    [
      [0, 1],
      [t, 1],
      [0, 1 - t],
    ],
    [
      [1, 1],
      [1, 1 - t],
      [1 - t, 1],
    ],
  ];
  const sq: [number, number][][] = [
    [
      [0, 0],
      [t, 0],
      [t, t],
      [0, t],
    ],
    [
      [1 - t, 0],
      [1, 0],
      [1, t],
      [1 - t, t],
    ],
    [
      [0, 1 - t],
      [t, 1 - t],
      [t, 1],
      [0, 1],
    ],
    [
      [1 - t, 1 - t],
      [1, 1 - t],
      [1, 1],
      [1 - t, 1],
    ],
  ];
  for (const pts of square ? sq : tri) polygon(g, pts);
}
