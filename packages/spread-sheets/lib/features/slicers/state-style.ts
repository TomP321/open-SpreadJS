import { SlicerStyles, TimelineStyles, SlicerStyle } from './styles.ts';

export const DEFAULT_SLICER_STYLE = 'SlicerStyleLight1';

/** Resolve a built-in style name ("SlicerStyleLight1") to a fresh instance. */
export function builtInSlicerStyle(name: string): SlicerStyle | undefined {
  let key: string | undefined;
  if (name.startsWith('TimeSlicerStyle'))
    key = name.slice('TimeSlicerStyle'.length).toLowerCase();
  else if (name.startsWith('SlicerStyle'))
    key = name.slice('SlicerStyle'.length).toLowerCase();
  if (!key) return undefined;
  // Static factories are installed dynamically on the catalogue constructors.
  const record = SlicerStyles as unknown as Record<
    string,
    (() => SlicerStyle) | undefined
  >;
  const timeline = TimelineStyles as unknown as Record<
    string,
    (() => SlicerStyle) | undefined
  >;
  const fn =
    (name.startsWith('Time') ? timeline[key] : record[key]) ??
    record[key] ??
    timeline[key];
  return typeof fn === 'function' ? fn() : undefined;
}
