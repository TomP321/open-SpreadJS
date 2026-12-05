import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function arrowPreview(id: string): React.ReactNode {
  // Official directions per index (TASK 55 pass-2, black-box zoom): 3 arrows = up/right/down,
  // 4 = up/up-right/down-right/down, 5 = up/up-right/right/down-right/down.
  const DIRS: Record<number, Array<'u' | 'r' | 'd' | 'ur' | 'dr'>> = {
    3: ['u', 'r', 'd'],
    4: ['u', 'ur', 'dr', 'd'],
    5: ['u', 'ur', 'r', 'dr', 'd'],
  };
  const arrow = (
    x: number,
    color: string,
    dir: 'u' | 'r' | 'd' | 'ur' | 'dr',
  ): React.ReactElement => {
    const path = arrowPath(x, dir);
    return (
      <path
        key={x}
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  };
  const colored = id.includes('Colored');
  let count = 3;
  if (id.includes('Five')) count = 5;
  else if (id.includes('Four')) count = 4;
  // Official: greens at the top, golds in the middle, deep red last; grays are one dark grey.
  const colors = colored
    ? coloredArrowPalette(count)
    : Array<string>(count).fill(ICONSET_TONE.gray);
  return (
    <>
      {DIRS[count].map((direction, index) =>
        arrow((count === 5 ? 4 : 6) + index * 10, colors[index], direction),
      )}
    </>
  );
}

function arrowPath(
  x: number,
  direction: 'u' | 'r' | 'd' | 'ur' | 'dr',
): string {
  switch (direction) {
    case 'u':
      return `M${x} 10.5V2.5m-2.4 2.6L${x} 1.2l2.4 3.9`;
    case 'd':
      return `M${x} 1.5v8m-2.4-2.6L${x} 10.8l2.4-3.9`;
    case 'r':
      return `M${x - 4} 6h8m-2.6-2.4L${x + 4.2} 6l-3.8 2.4`;
    case 'ur':
      return `M${x - 3} 9L${x + 3} 3m0 0h-3m3 0v3`;
    default:
      return `M${x - 3} 3l6 6m0 0v-3m0 3h-3`;
  }
}

function coloredArrowPalette(count: number): string[] {
  switch (count) {
    case 3:
      return [ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red];
    case 4:
      return [
        ICONSET_TONE.green,
        ICONSET_TONE.gold,
        ICONSET_TONE.gold,
        ICONSET_TONE.red,
      ];
    default:
      return [
        ICONSET_TONE.green,
        ICONSET_TONE.gold,
        ICONSET_TONE.gold,
        ICONSET_TONE.gold,
        ICONSET_TONE.red,
      ];
  }
}
