import type { NamedTemplatePreview } from "./preview-glyphs.tsx";
import { cellInteractionPreviews } from './cell-interaction-previews.tsx';
import { rowInteractionPreviews } from './row-interaction-previews.tsx';

export const interactionPreviews: NamedTemplatePreview[] = [
  ...cellInteractionPreviews,
  ...rowInteractionPreviews,
];
