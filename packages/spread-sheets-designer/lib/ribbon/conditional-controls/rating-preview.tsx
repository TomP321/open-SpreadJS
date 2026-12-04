import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function ratingPreview(id: string): React.ReactNode {
  const bar = (x: number, w: number, color: string): React.ReactElement => (
    <rect key={x} x={x} y={8.5 - w} width={4} height={w + 2.5} fill={color} />
  );
    const count = id.includes("Four") ? 4 : 5;
    const initialColors = ["#a6a6a6", "#9db98f"];
    return (
      <>
        {Array.from({ length: count }, (_, i) =>
          bar(
            3 + i * 9,
            i * 1.5 + 1.5,
            initialColors[i] ?? ICONSET_TONE.blue,
          ),
        )}
      </>
    );
}
