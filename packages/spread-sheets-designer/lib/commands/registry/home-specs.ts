import type { Spec } from './spec.ts';
import { createUndoSpecs } from './undo.ts';
import { createClipboardPasteSpecs } from './clipboard-paste.ts';
import { createClipboardToolsSpecs } from './clipboard-tools.ts';
import { createFontsSpecs } from './fonts.ts';
import { createBordersAndColorsSpecs } from './borders-and-colors.ts';
import { createAlignmentAndMergeSpecs } from './alignment-and-merge.ts';
import { createNumberFormatsSpecs } from './number-formats.ts';
import { createConditionalRulesSpecs } from './conditional-rules.ts';
import { createConditionalGalleriesSpecs } from './conditional-galleries.ts';
import { createCellStylesSpecs } from './cell-styles.ts';
import { createCellEditorsSpecs } from './cell-editors.ts';
import { createCellStructureSpecs } from './cell-structure.ts';
import { createEditingSpecs } from './editing.ts';
import { createContextCommandsSpecs } from './context-commands.ts';
import { createIndicatorsAndCommentsSpecs } from './indicators-and-comments.ts';

export const createHomeSpecs = (
  fontFamilies: string[],
  fontSizes: number[],
): Record<string, Spec> => ({
  ...createUndoSpecs(),
  ...createClipboardPasteSpecs(),
  ...createClipboardToolsSpecs(),
  ...createFontsSpecs(fontFamilies, fontSizes),
  ...createBordersAndColorsSpecs(),
  ...createAlignmentAndMergeSpecs(),
  ...createNumberFormatsSpecs(),
  ...createConditionalRulesSpecs(),
  ...createConditionalGalleriesSpecs(),
  ...createCellStylesSpecs(),
  ...createCellEditorsSpecs(),
  ...createCellStructureSpecs(),
  ...createEditingSpecs(),
  ...createContextCommandsSpecs(),
  ...createIndicatorsAndCommentsSpecs(),
});
