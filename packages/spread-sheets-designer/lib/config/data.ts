import type { IButtonGroup } from '../types.ts';
import {
  commandId,
  directionGroup,
  dropdown,
  buttonGroup,
} from './builders.ts';

export const dataGroups: IButtonGroup[] = [
  buttonGroup(
    'Data Binding',
    'ribbon-thumbnail-data-sources',
    {
      children: [
        dropdown('templateDesignMode', [
          commandId('loadSchema'),
          commandId('saveSchema'),
          commandId('clearBindingPath'),
          commandId('autoGenerateLabel'),
          commandId('bindDataManager'),
        ]),
      ],
    },
    { visibleWhen: '!activeSpreadIsDesignSpread' },
  ),
  buttonGroup(
    'Queries & Connections',
    'ribbon-thumbnail-queriedAndConnections',
    { commands: [commandId('editLinks')] },
    { visibleWhen: '!ReportSheetActive && !activeSpreadIsDesignSpread' },
  ),
  buttonGroup(
    'Sort & Filter',
    'ribbon-thumbnail-sortAndFilter',
    {
      children: [
        directionGroup('horizontal', [
          directionGroup('vertical', [
            commandId('sortAZData'),
            commandId('sortZAData'),
          ]),
          commandId('customSortData'),
          commandId('setFilterData'),
          directionGroup('vertical', [
            commandId('clearFilterData'),
            commandId('reapplyFilterData'),
          ]),
        ]),
      ],
    },
    { visibleWhen: '!ReportSheetActive && !activeSpreadIsDesignSpread' },
  ),
  buttonGroup('Data Tools', 'ribbon-thumbnail-datatools', {
    children: [
      directionGroup('horizontal', [
        commandId('textToColumn'),
        dropdown('dataValidation', [
          commandId('dropdownDataValidation'),
          commandId('circleInvalidDataCommand'),
          commandId('clearInvalidCircles'),
        ]),
        // TASK 135: the official keeps a second Data Validation launcher in the same group,
        // visible only while a report sheet is being designed (visibleContext on the command).
        { commands: [commandId('dataValidationInReportSheet')] },
        commandId('removeDuplicates'),
      ]),
    ],
  }),
  buttonGroup(
    'Outline',
    'ribbon-thumbnail-outline',
    {
      children: [
        directionGroup('horizontal', [
          directionGroup('vertical', [
            dropdown('group', [
              commandId('innerGroup'),
              commandId('autoOutline'),
            ]),
            dropdown('ungroup', [
              commandId('innerUngroup'),
              commandId('clearOutline'),
            ]),
            commandId('subtotal'),
          ]),
          directionGroup('vertical', [
            commandId('showDetail'),
            commandId('hideDetail'),
          ]),
        ]),
      ],
    },
    {
      visibleWhen: '!ReportSheetActive && !activeSpreadIsDesignSpread',
      indicator: 'indicatorOutline',
    },
  ),
  buttonGroup(
    'Forecast',
    'ribbon-thumbnail-forecast',
    {
      children: [
        dropdown('whatIfAnalysis', [
          commandId('showScenarioPanel'),
          commandId('goalSeek'),
          commandId('dataTable'),
        ]),
      ],
    },
    {
      visibleWhen:
        '!ReportSheetActive && !TableSheetActive && !DataManagerActive && !IsInTableSheetDesignMode && !GanttSheetActive && !activeSpreadIsDesignSpread',
    },
  ),
];
