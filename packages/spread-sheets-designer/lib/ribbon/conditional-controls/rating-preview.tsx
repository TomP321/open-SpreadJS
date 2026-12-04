import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function ratingPreview(id: string): React.ReactNode {
  const bar = (x: number, w: number, color: string): React.ReactElement => (
    <rect key={x} x={x} y={8.5 - w} width={4} height={w + 2.5} fill={color} />
  );
    const n = id.includes("Four") ? 4 : 5;
    return (
      <>
        {Array.from({ length: n }, (_, i) =>
          bar(
            3 + i * 9,
            i * 1.5 + 1.5,
            i === 0 ? "#a6a6a6" : i === 1 ? "#9db98f" : ICONSET_TONE.blue,
          ),
        )}
      </>
    );
}
