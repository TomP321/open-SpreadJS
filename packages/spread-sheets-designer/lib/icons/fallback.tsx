import React from 'react';
import { rect, P, line } from './primitives.tsx';

export const fallbackIcons: Record<string, React.ReactNode> = {
  default: (
    <>
      {rect(6, 6, 20, 20, P.paleBlue, 2, P.blue)}
      {line('M11 16h10M16 11v10', P.blue, 2)}
    </>
  ),
};
