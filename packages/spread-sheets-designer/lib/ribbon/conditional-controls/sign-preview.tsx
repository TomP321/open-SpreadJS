import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function signPreview(): React.ReactNode {
    // Official "signs": green circle, gold triangle, red diamond.
    return (
      <>
        <circle cx={7} cy={6} r={3.6} fill={ICONSET_TONE.green} />
        <path d="M22 9.5l4.5-7 4.5 7z" fill={ICONSET_TONE.gold} />
        <path d="M44 2.4l4 3.6-4 3.6-4-3.6z" fill={ICONSET_TONE.red} />
      </>
    );
}
