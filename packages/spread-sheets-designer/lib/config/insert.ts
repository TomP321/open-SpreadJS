import type { IButtonGroup } from '../types.ts';
import {
  commandId,
  directionGroup,
  dropdown,
  group,
  buttonGroup,
} from './builders.ts';
import { chartPreviews } from './chart-previews.ts';

export const insertGroups: IButtonGroup[] = [
  buttonGroup(
    'Tables',
    'ribbon-thumbnail-table',
    {
      children: [
        dropdown('insertTable', [commandId('insertTableFromDataTable')]),
        dropdown('insertPivotTable', [
          commandId('insertPivotTableFromDataTable'),
        ]),
      ],
    },
    { visibleWhen: '!ReportSheetActive' },
  ),
  buttonGroup('Charts', 'ribbon-thumbnail-chart', {
    direction: 'horizontal',
    children: [
      commandId('insertChart'),
      directionGroup('vertical', [
        directionGroup('horizontal', chartPreviews.slice(0, 3)),
        directionGroup('horizontal', chartPreviews.slice(3, 6)),
        directionGroup('horizontal', chartPreviews.slice(6)),
      ]),
      commandId('insertBarCode'),
      dropdown('sparklineGallery', [
        group('lineSparklineGroup', [
          commandId('sparklinesLineSparkline'),
          commandId('sparklinesAreaSparkline'),
        ]),
        group('barSparklineGroup', [
          commandId('sparklinesColumnSparkline'),
          commandId('sparklinesWinLossSparkline'),
          commandId('sparklinesStackedSparkline'),
          commandId('sparklinesCascadeSparkline'),
          commandId('sparklinesParetoSparkline'),
          commandId('sparklinesHBarSparkline'),
          commandId('sparklinesVBarSparkline'),
          commandId('sparklinesHistogramSparkline'),
        ]),
        group('pieSparklineGroup', [commandId('sparklinesPieSparkline')]),
        group('scatterSparklineGroup', [
          commandId('sparklinesScatterSparkline'),
          commandId('sparklinesSpreadsSparkline'),
        ]),
        group('calendarSparklineGroup', [
          commandId('sparklinesMonthSparkline'),
          commandId('sparklinesYearSparkline'),
        ]),
        group('otherSparklineGroup', [
          commandId('sparklinesBoxPlotSparkline'),
          commandId('sparklinesBulletSparkline'),
          commandId('sparklinesVarianceSparkline'),
          commandId('sparklinesRangeBlockSparkline'),
          commandId('sparklinesGaugeKPISparkline'),
          commandId('sparklineImageSparkline'),
          commandId('sparklinesLollipopVarianceSparkline'),
          commandId('sparklinesProgressSparkline'),
        ]),
      ]),
    ],
  }),
  buttonGroup('Illustrations', 'ribbon-thumbnail-illustration', {
    children: [
      dropdown('insertPicture', [
        commandId('placeInCells'),
        commandId('placeOverCells'),
      ]),
      // TASK 135: official shape — shape/form-control pickers are single big commands that
      // open the gallery menu (no per-shape command names in the ribbon).
      commandId('insertShape'),
      commandId('insertCameraShape'),
      commandId('insertFormControlShape'),
    ],
  }),
  buttonGroup(
    'Links',
    'ribbon-thumbnail-hyperlink',
    { commands: [commandId('insertHyperLink')] },
    { visibleWhen: '!ReportSheetActive' },
  ),
  buttonGroup('Controls', 'ribbon-thumbnail-insertTextBox', {
    commands: [commandId('insertCheckbox'), commandId('InsertTextBox')],
  }),
];
