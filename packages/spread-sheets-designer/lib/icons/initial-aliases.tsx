import React from 'react';
import { g, P, path } from './primitives.tsx';

export function registerInitialAliases(
  icons: Record<string, React.ReactNode>,
): void {
  icons['ribbon-thumbnail-undoredo'] = (
    <>
      {g('M21 9.5H14a7 7 0 0 0 0 14h11.5', P.gray, 2.8)}
      {path('M17.5 4.5 11.5 9.5l6 5.2', P.gray)}
      {g('M15 16h8a5 5 0 0 1 0 10h-4', P.lightGray, 2.4)}
    </>
  );
  icons['ribbon-thumbnail-chart-alt-text'] = icons['ribbon-button-chart'];
}
