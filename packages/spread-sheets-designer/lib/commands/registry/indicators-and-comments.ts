import type { Spec } from './spec.ts';
import { r } from './resources.ts';

/* The trial's Home-tab group-indicator enablement expression (TASK 152, measured `enableContext`
 * of indicatorAlignment / indicatorFonts / indicatorNumbers — all three are the Format Cells
 * launcher, so they share one context). */
const FC_INDICATOR_ENABLE =
  'AllowFormatCells && !DisableHomeButton && !ChartSelected && !ShapeSelected && !FloatingObjectSelected && !pictureSelected && !SlicerSelected && !SelectedOrEditComments';

export const createIndicatorsAndCommentsSpecs = (): Record<string, Spec> => ({
  /* TASK 152 (`.probe/t152/shape2.json`, the trial's own `getCommand(name)` descriptors): the
   * ribbon GROUP INDICATORS (the small launcher in a group's corner) are executable commands on
   * the trial, and every comment path of the context menu is registered WITHOUT `execute`
   * (`exec:false` measured) — the menu item itself dispatches, not the public command. Ours
   * either lacked the name (so `getCommand(...)` was undefined and the dialog was unreachable
   * through the public API) or, for the comment rows, exposed an `execute` the trial does not. */
  indicatorPage: { tip: '${res.ribbon.pageLayout.scaleToFit.indicator}' },
  indicatorSheet: { tip: '${res.ribbon.pageLayout.sheetOptions.indicator}' },
  indicatorOutline: {
    tip: '${res.ribbon.data.outlineIndicator}',
    enableContext:
      '!IsActualProtected && AllowOutline && !ChartSelected && !ShapeSelected && !FloatingObjectSelected && !pictureSelected && !SlicerSelected && !SelectedOrEditComments',
  },
  indicatorAlignment: {
    tip: r('alignmentIndicator'),
    enableContext: FC_INDICATOR_ENABLE,
  },
  indicatorFonts: {
    tip: r('fontsIndicator'),
    enableContext: FC_INDICATOR_ENABLE,
  },
  indicatorNumbers: {
    tip: r('numbersIndicator'),
    enableContext: FC_INDICATOR_ENABLE,
  },
  formatComment: {
    text: '${res.contextMenu.formatComment}',
    visibleContext:
      '!ActiveCellHasThreadedComment && (ClickViewport && HasComments && AllowEditObject && HasComments && AllowEditObject)',
  },
  threadedCommentPanel: {
    title: '${res.selectionPanel.selection}',
  },
  'gc.spread.contextMenu.insertThreadedComment': {
    text: '${res.contextMenu.newThreadedComment}',
  },
  'gc.spread.contextMenu.deleteThreadedComment': {
    text: '${res.contextMenu.deleteThreadedComment}',
  },
  'gc.spread.contextMenu.editComment': {
    text: '${res.contextMenu.editComment}',
  },
  'gc.spread.contextMenu.replyToThreadedComment': {
    text: '${res.contextMenu.replyToThreadedComment}',
  },
});
