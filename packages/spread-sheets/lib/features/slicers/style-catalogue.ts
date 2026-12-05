import { asRecord } from '../../object-access.ts';
import type { JsonRecord } from '../../serialization.ts';
import styles from './builtin-styles.json';
import { SlicerStyle } from './style-model.ts';
import { TimelineStyle } from './style-timeline.ts';

const SLICER_NAMES = [
  'light1',
  'light2',
  'light3',
  'light4',
  'light5',
  'light6',
  'other1',
  'other2',
  'dark1',
  'dark2',
  'dark3',
  'dark4',
  'dark5',
  'dark6',
];

const TIMELINE_NAMES = [
  'light1',
  'light2',
  'light3',
  'light4',
  'light5',
  'light6',
  'dark1',
  'dark2',
  'dark3',
  'dark4',
  'dark5',
  'dark6',
];

const SLICER_STYLES: Record<string, JsonRecord> = styles.slicer;

const TIMELINE_STYLES: Record<string, JsonRecord> = styles.timeline;

const builtinKey = (family: string, name: string): string =>
  `${family}${name[0]!.toUpperCase()}${name.slice(1)}`;

/** Factory statiche degli stili slicer predefiniti (light, dark e altri); ogni chiamata crea un nuovo stile. */
export class SlicerStyles {
  constructor() {
    /* static catalogue */
  }
}

for (const name of SLICER_NAMES)
  asRecord(SlicerStyles)[name] = () =>
    SlicerStyle._fromBuiltin(SLICER_STYLES[builtinKey('SlicerStyle', name)]!);

/** Factory statiche degli stili timeline predefiniti (light e dark); gli stili restituiti sono personalizzabili indipendentemente. */
export class TimelineStyles {
  constructor() {
    /* static catalogue */
  }
}

for (const name of TIMELINE_NAMES)
  asRecord(TimelineStyles)[name] = () => {
    const style = new TimelineStyle();
    style.fromJSON(TIMELINE_STYLES[builtinKey('TimeSlicerStyle', name)]!);
    return style;
  };
