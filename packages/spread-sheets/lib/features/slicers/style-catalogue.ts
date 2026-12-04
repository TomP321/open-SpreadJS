import type { JsonRecord } from '../../serialization.ts';
import styles from './builtin-styles.json';
import { SlicerStyle } from './style-model.ts';
import { TimelineStyle } from './style-timeline.ts';

const SLICER_NAMES = ['light1', 'light2', 'light3', 'light4', 'light5', 'light6', 'other1', 'other2', 'dark1', 'dark2', 'dark3', 'dark4', 'dark5', 'dark6'];

const TIMELINE_NAMES = ['light1', 'light2', 'light3', 'light4', 'light5', 'light6', 'dark1', 'dark2', 'dark3', 'dark4', 'dark5', 'dark6'];

const SLICER_STYLES = (styles as { slicer: Record<string, JsonRecord> }).slicer;

const TIMELINE_STYLES = (styles as { timeline: Record<string, JsonRecord> }).timeline;

const builtinKey = (family: string, name: string): string =>
  `${family}${name[0]!.toUpperCase()}${name.slice(1)}`;

export class SlicerStyles {
  constructor() { /* static catalogue */ }
}

for (const name of SLICER_NAMES)
  (SlicerStyles as unknown as Record<string, () => SlicerStyle>)[name] =
    () => SlicerStyle._fromBuiltin(SLICER_STYLES[builtinKey('SlicerStyle', name)]!);

export class TimelineStyles {
  constructor() { /* static catalogue */ }
}

for (const name of TIMELINE_NAMES)
  (TimelineStyles as unknown as Record<string, () => TimelineStyle>)[name] = () => {
    const style = new TimelineStyle();
    style.fromJSON(TIMELINE_STYLES[builtinKey('TimeSlicerStyle', name)]!);
    return style;
  };
