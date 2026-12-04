import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function boxPreview(): React.ReactNode {
    const colors = [ICONSET_TONE.blue, ICONSET_TONE.blue, ICONSET_TONE.blue, "#dfe6ee", "#f4f6f8"];
    return (
      <>
        {Array.from({ length: 5 }, (_, i) => (
          <rect
            key={i}
            x={2 + i * 9}
            y={2}
            width={8}
            height={8}
            fill={colors[i]}
            stroke="#8f8f8f"
            strokeWidth={1}
          />
        ))}
      </>
    );
}
