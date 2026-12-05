import type { Spec } from './spec.ts';
import { createInsertChartsAndTablesSpecs } from './insert-charts-and-tables.ts';
import { createInsertObjectsSpecs } from './insert-objects.ts';
import { createShapeFormatStylesSpecs } from './shape-format-styles.ts';
import { createShapeArrangeSpecs } from './shape-arrange.ts';
import { createPageSetupSpecs } from './page-setup.ts';
import { createPageScalingSpecs } from './page-scaling.ts';
import { createPageSheetOptionsSpecs } from './page-sheet-options.ts';
import { createPageSetupMenuSpecs } from './page-setup-menu.ts';
import { createFormulasGallerySpecs } from './formulas-gallery.ts';
import { createFormulaControlsSpecs } from './formula-controls.ts';
import { createDataToolsSpecs } from './data-tools.ts';
import { createDataValidationSpecs } from './data-validation.ts';
import { createDataOutlineAndAnalysisSpecs } from './data-outline-and-analysis.ts';
import { createReviewCommentsSpecs } from './review-comments.ts';
import { createViewHeadersSpecs } from './view-headers.ts';
import { createViewFocusCellSpecs } from './view-focus-cell.ts';
import { createViewZoomAndPanesSpecs } from './view-zoom-and-panes.ts';
import { createDataBindingAndPicturesSpecs } from './data-binding-and-pictures.ts';
import { createSettingsSpecs } from './settings.ts';

export const createTabSpecs = (
  ribbonFunctions: (category: string) => string[],
  moreFunctionCategories: {
    command: string;
    category: string;
    label: string;
  }[],
): Record<string, Spec> => ({
  ...createInsertChartsAndTablesSpecs(),
  ...createInsertObjectsSpecs(),
  ...createShapeFormatStylesSpecs(),
  ...createShapeArrangeSpecs(),
  ...createPageSetupSpecs(),
  ...createPageScalingSpecs(),
  ...createPageSheetOptionsSpecs(),
  ...createPageSetupMenuSpecs(),
  ...createFormulasGallerySpecs(ribbonFunctions, moreFunctionCategories),
  ...createFormulaControlsSpecs(),
  ...createDataToolsSpecs(),
  ...createDataValidationSpecs(),
  ...createDataOutlineAndAnalysisSpecs(),
  ...createReviewCommentsSpecs(),
  ...createViewHeadersSpecs(),
  ...createViewFocusCellSpecs(),
  ...createViewZoomAndPanesSpecs(),
  ...createDataBindingAndPicturesSpecs(),
  ...createSettingsSpecs(),
});
