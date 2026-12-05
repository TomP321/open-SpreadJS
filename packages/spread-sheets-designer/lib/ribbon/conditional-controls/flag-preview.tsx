import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function flagPreview(): React.ReactNode {
  return (
    <>
      {[ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red].map((c, i) => (
        <g key={c}>
          <path
            d={`M${6 + i * 12} 11.5V1.5`}
            stroke="#595959"
            strokeWidth={1.4}
          />
          <path d={`M${6 + i * 12} 2l7.5 2.2-7.5 2.2z`} fill={c} />
        </g>
      ))}
    </>
  );
}
