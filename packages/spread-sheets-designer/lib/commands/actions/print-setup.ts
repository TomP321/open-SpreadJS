import {
  extendView,
  printInfoOf,
  type PrintInfo,
} from '../../core-internals.ts';
import {
  fitPagesValue,
  MARGIN_PRESETS,
  PAPER_ITEMS,
} from '../../page-setup.ts';
import {
  clearPrintAreaRange,
  setPaperKind,
  setPrintAreaRange,
  togglePrintLineVisible,
} from '../page-layout-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { ExtraAction } from './action-handler.ts';

export const applyPrintSetupCommands: ExtraAction = (d, name, args, sheet) => {
  switch (name) {
    case 'fitPageWidth':
    case 'fitPageTall':
    case 'fitPageScale':
      // Trial (TASK 75): applied by the ribbon with a property name; bare execute is ignored.
      if (args.propertyName === undefined) return;
      if (name === 'fitPageWidth')
        printInfoOf(sheet).fitPagesWide(
          fitPagesValue(String(args.value ?? 'Automatic')),
        );
      else if (name === 'fitPageTall')
        printInfoOf(sheet).fitPagesTall(
          fitPagesValue(String(args.value ?? 'Automatic')),
        );
      else {
        /* TASK 135 battery (fitPageScale): the official marks its combo invalid for a
         * non-numeric payload — its `checked` flips off afterwards. TASK 144
         * (battery `fitPageScale.zoomFactor`): the trial ALSO keeps a non-numeric payload
         * VERBATIM in printInfo — `{}` serialises back as `{}`. */
        if (!Number.isFinite(Number(args.value))) {
          d._fitScaleDirty = true;
          // The typed setter accepts a number, but command compatibility requires the raw payload.
          extendView<{ zoomFactor(value: unknown): unknown }, PrintInfo>(
            printInfoOf(sheet),
          ).zoomFactor(args.value);
          return;
        }
        const percent = Math.max(10, Math.min(400, Number(args.value)));
        printInfoOf(sheet).zoomFactor(percent / 100);
        return;
      }
    case 'orientationPortrait':
      printInfoOf(sheet).orientation(1);
      return;
    case 'orientationLandscape':
      printInfoOf(sheet).orientation(2);
      return;
    /* Trial (TASK 75 sweep): the margins/paper DROPDOWN parents do nothing on a bare
     * execute — only the picked item carries the value through `args.value`. */
    case 'marginSelector': {
      if (args.value === undefined) return;
      // Ribbon values are preset keys; keep the existing fallback for other keys.
      const preset =
        MARGIN_PRESETS[String(args.value) as keyof typeof MARGIN_PRESETS] ??
        MARGIN_PRESETS.Normal;
      printInfoOf(sheet).margin({ ...preset });
      return;
    }
    case 'paperKindSelector': {
      if (args.value === undefined) return;
      const paper = PAPER_ITEMS.find(
        (item) => item.text === String(args.value),
      );
      if (paper) {
        setPaperKind(sheet, paper.kind);
        d._paperTouched = true;
      }
      return;
    }
    case 'setPrintArea':
      setPrintAreaRange(sheet);
      return;
    case 'clearPrintArea':
      clearPrintAreaRange(sheet);
      return;
    case 'pageLayoutPrintGridlines': {
      // The trial's first Sheet Options interaction seeds header visibility and the
      // first page number into printInfo; those touched fields then persist.
      d.syncPageLayoutDefaults(sheet);
      const pi = printInfoOf(sheet);
      pi.showGridLine(!pi.showGridLine());
      return;
    }
    case 'pageLayoutPrintHeadings': {
      const pi = printInfoOf(sheet);
      // PrintVisibilityType: inherit = 0 (shown, ribbon checked), hide = 1, show = 2.
      // The toggle matches the ribbon state rule (checked unless explicitly hidden), so the
      // first click on a fresh (inherit) sheet writes hide (1), same as the official.
      const wasChecked =
        pi.showRowHeader() !== 1 && pi.showColumnHeader() !== 1;
      d.syncPageLayoutDefaults(sheet);
      pi.showRowHeader(wasChecked ? 1 : 2);
      pi.showColumnHeader(wasChecked ? 1 : 2);
      return;
    }
    case 'printLineVisible':
      togglePrintLineVisible(sheet);
      return;
    default:
      return unhandledAction;
  }
};
