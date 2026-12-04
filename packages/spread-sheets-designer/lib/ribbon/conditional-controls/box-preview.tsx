import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function boxPreview(): React.ReactNode {
    return (
      <>
        {Array.from({ length: 5 }, (_, i) => (
          <rect
            key={i}
            x={2 + i * 9}
            y={2}
            width={8}
            height={8}
            fill={i < 3 ? ICONSET_TONE.blue : i === 3 ? "#dfe6ee" : "#f4f6f8"}
            stroke="#8f8f8f"
            strokeWidth={1}
          />
        ))}
      </>
    );
}
