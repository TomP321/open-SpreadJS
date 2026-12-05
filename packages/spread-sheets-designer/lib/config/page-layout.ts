import type { IButtonGroup } from '../types.ts';
import { commandId, directionGroup, buttonGroup } from './builders.ts';
import { pageSetupGroup } from './page-setup.ts';

export const pageLayoutGroups: IButtonGroup[] = [
  buttonGroup('Themes', 'ribbon-thumbnail-themes', {
    children: [
      commandId('ThemeSetting'),
      directionGroup('vertical', [
        commandId('ThemeColors'),
        commandId('ThemeFonts'),
      ]),
    ],
  }),
  buttonGroup('Page Setup', 'ribbon-thumbnail-page-setup', pageSetupGroup, {
    indicator: 'indicatorPage',
    class: 'rb-page-setup',
  }),
  buttonGroup('Background', 'ribbon-thumbnail-page-setup', {
    children: [
      commandId('worksheetBackground'),
      commandId('deleteWorksheetBackground'),
      directionGroup('vertical', [
        commandId('worksheetBackgroundRepeat'),
        commandId('worksheetBackgroundOverContent'),
      ]),
    ],
  }),
  buttonGroup(
    'Scale to Fit',
    'ribbon-thumbnail-scale-to-fit',
    {
      children: [
        directionGroup('horizontal', [
          directionGroup('vertical', [
            commandId('scaleToFitWidthText'),
            commandId('scaleToFitHeightText'),
            commandId('scaleToFitScaleText'),
          ]),
          directionGroup('vertical', [
            commandId('fitPageWidth'),
            commandId('fitPageTall'),
            commandId('fitPageScale'),
          ]),
        ]),
      ],
    },
    { indicator: 'indicatorPage', visibleWhen: '!ReportSheetActive' },
  ),
  buttonGroup(
    'Sheet Options',
    'ribbon-thumbnail-sheet-option',
    {
      children: [
        {
          direction: 'horizontal',
          children: [
            {
              direction: 'vertical',
              visibleWhen: '!ReportSheetActive',
              commands: [
                commandId('pageLayoutGridlinesText'),
                commandId('pageLayoutViewGridlines'),
                commandId('pageLayoutPrintGridlines'),
              ],
            },
            { commands: [commandId('pageLayoutGridLineSeparator')] },
            {
              direction: 'vertical',
              visibleWhen: '!ReportSheetActive',
              commands: [
                commandId('pageLayoutHeadingsText'),
                commandId('pageLayoutViewHeadings'),
                commandId('pageLayoutPrintHeadings'),
              ],
            },
            { commands: [commandId('pageLayoutGridLineSeparator')] },
            {
              className: 'gc-designer-print-line-visible',
              commands: [commandId('printLineVisible')],
            },
          ],
        },
      ],
    },
    { indicator: 'indicatorSheet', class: 'rb-sheet-options' },
  ),
];
