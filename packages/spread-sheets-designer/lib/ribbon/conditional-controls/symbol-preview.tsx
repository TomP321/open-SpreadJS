import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function symbolPreview(id: string): React.ReactNode {
    const circled = id.includes("Circled");
    // Official order: green check, gold exclamation, red cross.
    return (
      <>
        {[ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red].map((c, i) => (
          <g key={c}>
            {circled && (
              <circle cx={8 + i * 12} cy={6} r={4.8} fill={c} stroke="none" />
            )}
            {i === 0 ? (
              <path
                d={`M${5 + i * 12} 6l2 2.4 3.4-4.4`}
                fill="none"
                stroke={circled ? "#ffffff" : c}
                strokeWidth={1.6}
              />
            ) : i === 1 ? (
              <>
                <rect
                  x={7 + i * 12}
                  y={2.4}
                  width={1.9}
                  height={5}
                  fill={circled ? "#ffffff" : c}
                />
                <rect
                  x={7 + i * 12}
                  y={8.6}
                  width={1.9}
                  height={1.9}
                  fill={circled ? "#ffffff" : c}
                />
              </>
            ) : (
              <path
                d={`M${5.5 + i * 12} 3.5l5 5m0-5l-5 5`}
                stroke={circled ? "#ffffff" : c}
                strokeWidth={1.6}
                fill="none"
              />
            )}
          </g>
        ))}
      </>
    );
}
