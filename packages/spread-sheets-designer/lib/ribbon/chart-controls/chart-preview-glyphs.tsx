import type React from 'react';
import { columnBarGlyphs } from './column-bar-glyphs.tsx';
import { hierarchyWaterfallGlyphs } from './hierarchy-waterfall-glyphs.tsx';
import { stockRadarGlyphs } from './stock-radar-glyphs.tsx';
import { lineAreaGlyphs } from './line-area-glyphs.tsx';
import { pieComboGlyphs } from './pie-combo-glyphs.tsx';
import { scatterBubbleGlyphs } from './scatter-bubble-glyphs.tsx';

const glyphs: Record<string, React.ReactNode> = {
  ...columnBarGlyphs,
  ...hierarchyWaterfallGlyphs,
  ...stockRadarGlyphs,
  ...lineAreaGlyphs,
  ...pieComboGlyphs,
  ...scatterBubbleGlyphs,
};

export function chartPreviewGlyph(name: string): React.ReactNode {
  return glyphs[name] ?? null;
}
