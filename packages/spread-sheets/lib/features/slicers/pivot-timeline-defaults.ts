import { GC } from '../../generated/enums.ts';
import { asRecord } from '../../object-access.ts';
import type { PivotTableTimelineSlicer } from './pivot-timeline-slicer.ts';

export const TimelineLevel = GC.Spread.Sheets.Slicers.TimelineLevel;

export function initTimelineDefaults(receiver: PivotTableTimelineSlicer): void {
    receiver.typeName = '3';
    receiver.customProps.type = 'timeline';
    receiver.customProps.pivotTables = [];
    receiver.customProps.captionName = '';
    receiver.customProps.level = TimelineLevel.months;
    receiver.customProps.showTimeLevel = true;
    receiver.customProps.showSelectionLabel = true;
    receiver.customProps.showHorizontalScrollbar = true;
    receiver.customProps.style = 'TimeSlicerStyleLight1';
    receiver.customProps.alt = '';
    receiver.customProps.canPrint = true;
    // Trial default timeline geometry (black-box probe v12).
    const props = receiver.propsValue();
    props.width = 345;
    props.height = 145;
    // The trial timeline object does not expose the item-list members of the
    // base slicer; shadow them so the API surface matches.
    const hidden = asRecord(receiver);
    for (const member of ['multiSelect', 'itemHeight', 'columnCount', 'sortState',
      'showNoDataItems', 'showNoDataItemsInLast', 'visuallyNoDataItems']) hidden[member] = undefined;
}
