import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function trianglePreview(): React.ReactNode {
    // Official coloured triangles: green up-triangle, gold bar, red down-triangle.
    return (
      <>
        <path d="M4 9.5L8.5 2.5 13 9.5z" fill={ICONSET_TONE.green} />
        <rect x={21} y={5} width={11} height={2.8} fill={ICONSET_TONE.gold} />
        <path d="M39 2.5l4.5 7 4.5-7z" fill={ICONSET_TONE.red} />
      </>
    );
}
