import type { PivotTableTheme } from '../pivot/theme.ts';
import { builtInPivotTheme } from '../pivot/theme-statics.ts';
import {
  type SlicerStyle,
  type TimelineStyle,
  SlicerStyles,
  TimelineStyles,
} from '../features/slicers/styles.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

/** Finds the built-in slicer/timeline style whose registered name matches (case-insensitive). */
function findBuiltInSlicerStyle<T extends SlicerStyle>(
  catalogue: unknown,
  name: string,
): T | undefined {
  // Style factories are installed dynamically as named catalogue members.
  const holder = catalogue as Record<string, unknown>;
  const key = String(name).toLowerCase();
  for (const entry of Object.keys(holder)) {
    const factory = holder[entry];
    if (typeof factory !== 'function' || entry === 'constructor') continue;
    // Known catalogue factories return the style subtype chosen by the caller.
    const style = (factory as () => T).call(catalogue);
    if (style && String(style.name?.() ?? '').toLowerCase() === key)
      return style;
  }
  return undefined;
}

export function resolvedDefaultThemes(this: Workbook): {
  pivot?: PivotTableTheme;
  slicer?: SlicerStyle;
  timeline?: TimelineStyle;
} {
  const state = workbookState(this);
  const out: {
    pivot?: PivotTableTheme;
    slicer?: SlicerStyle;
    timeline?: TimelineStyle;
  } = {};
  const stored = state._defaultThemes.pivot;
  if (typeof stored === 'string') {
    // TASK 93: the gallery's Set As Default stores a theme name; resolve both
    // custom themes (`customPivotTableThemes`) and built-in theme keys.
    const custom = this.customPivotTableThemes.get(stored);
    const builtIn = custom ? undefined : builtInPivotTheme(stored);
    if (custom ?? builtIn) out.pivot = custom ?? builtIn;
  } else if (stored) out.pivot = stored;
  const storedSlicer = state._defaultThemes.slicer;
  if (typeof storedSlicer === 'string') {
    const style = findBuiltInSlicerStyle<SlicerStyle>(
      SlicerStyles,
      storedSlicer,
    );
    if (style) out.slicer = style;
  } else if (storedSlicer) out.slicer = storedSlicer;
  const storedTimeline = state._defaultThemes.timeline;
  if (typeof storedTimeline === 'string') {
    const style = findBuiltInSlicerStyle<TimelineStyle>(
      TimelineStyles,
      storedTimeline,
    );
    if (style) out.timeline = style;
  } else if (storedTimeline) out.timeline = storedTimeline;
  return out;
}
