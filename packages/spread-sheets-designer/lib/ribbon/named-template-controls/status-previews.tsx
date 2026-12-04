import type { NamedTemplatePreview } from "./preview-glyphs.tsx";
import { workflowPreviews } from './workflow-previews.tsx';
import { scoreInventoryPreviews } from './score-inventory-previews.tsx';
import { ratingTogglePreviews } from './rating-toggle-previews.tsx';

export const statusPreviews: NamedTemplatePreview[] = [
  ...workflowPreviews,
  ...scoreInventoryPreviews,
  ...ratingTogglePreviews,
];
