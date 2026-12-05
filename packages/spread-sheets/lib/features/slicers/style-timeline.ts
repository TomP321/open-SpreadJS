import type { JsonRecord } from '../../serialization.ts';
import { SlicerStyleInfo } from './style-info.ts';
import { type SlicerStyleInfoValue, SlicerStyle } from './style-model.ts';

/**
 * Stile slicer specifico per etichette della timeline, selettore di livello e blocchi di periodo selezionati e non selezionati.
 * @remarks Parziale: il renderer della fascia non legge lo slot selectedTimeBlockSpaceStyle.
 */
export class TimelineStyle extends SlicerStyle {
  protected static override keys = [
    'wholeSlicerStyle',
    'headerStyle',
    'selectionLabelStyle',
    'timeLevelStyle',
    'periodLabel1Style',
    'periodLabel2Style',
    'selectedTimeBlockStyle',
    'unselectedTimeBlockStyle',
    'selectedTimeBlockSpaceStyle',
  ];
  // Own declarations (the contract repeats these on the subclass): delegate up.
  name(value?: string): string | undefined | this {
    return super.name(value);
  }
  headerStyle(
    value?: SlicerStyleInfo | JsonRecord,
  ): SlicerStyleInfoValue | this {
    return super.headerStyle(value);
  }
  wholeSlicerStyle(
    value?: SlicerStyleInfo | JsonRecord,
  ): SlicerStyleInfoValue | this {
    return super.wholeSlicerStyle(value);
  }
  toJSON(): JsonRecord {
    return super.toJSON();
  }
  fromJSON(data: JsonRecord): void {
    super.fromJSON(data);
  }
  periodLabel1Style(
    value?: SlicerStyleInfo | JsonRecord,
  ): SlicerStyleInfoValue | this {
    return this.accessor('periodLabel1Style', value);
  }
  periodLabel2Style(
    value?: SlicerStyleInfo | JsonRecord,
  ): SlicerStyleInfoValue | this {
    return this.accessor('periodLabel2Style', value);
  }
  selectionLabelStyle(
    value?: SlicerStyleInfo | JsonRecord,
  ): SlicerStyleInfoValue | this {
    return this.accessor('selectionLabelStyle', value);
  }
  timeLevelStyle(
    value?: SlicerStyleInfo | JsonRecord,
  ): SlicerStyleInfoValue | this {
    return this.accessor('timeLevelStyle', value);
  }
  selectedTimeBlockStyle(
    value?: SlicerStyleInfo | JsonRecord,
  ): SlicerStyleInfoValue | this {
    return this.accessor('selectedTimeBlockStyle', value);
  }
  unselectedTimeBlockStyle(
    value?: SlicerStyleInfo | JsonRecord,
  ): SlicerStyleInfoValue | this {
    return this.accessor('unselectedTimeBlockStyle', value);
  }
  selectedTimeBlockSpaceStyle(
    value?: SlicerStyleInfo | JsonRecord,
  ): SlicerStyleInfoValue | this {
    return this.accessor('selectedTimeBlockSpaceStyle', value);
  }
}
