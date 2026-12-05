import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function starPreview(): React.ReactNode {
  // Official: gold-filled, half-gold, outline-only stars, evenly spaced and NOT overlapping.
  const star = (cx: number, cy: number, r: number): string => {
    const pts: string[] = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rr = k % 2 ? r * 0.44 : r;
      pts.push(
        `${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`,
      );
    }
    return `M${pts.join('L')}Z`;
  };
  return (
    <>
      {[
        [ICONSET_TONE.gold, '#b58900'],
        ['#f2ddb0', '#b58900'],
        ['#ffffff', '#b58900'],
      ].map(([f, s], i) => (
        <path
          key={i}
          d={star(8 + i * 11.5, 6.4, 5)}
          fill={f}
          stroke={s}
          strokeWidth={0.9}
        />
      ))}
    </>
  );
}
