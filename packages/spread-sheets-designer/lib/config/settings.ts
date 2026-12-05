import type { IButtonGroup } from '../types.ts';
import { commandId, directionGroup, buttonGroup } from './builders.ts';

export const settingsGroups: IButtonGroup[] = [
  buttonGroup(
    'Spread Settings',
    'ribbon-thumbnail-spreadsettings',
    {
      children: [
        directionGroup('horizontal', [
          commandId('spreadSettingGeneral'),
          directionGroup('vertical', [
            commandId('spreadSettingScrollBar'),
            commandId('spreadSettingCalculation'),
            commandId('spreadSettingTabStrip'),
          ]),
        ]),
      ],
    },
    { class: 'rb-spread-settings' },
  ),
  buttonGroup(
    'Sheet Settings',
    'ribbon-thumbnail-sheetsettings',
    {
      children: [
        directionGroup('horizontal', [
          commandId('sheetSettingGeneral'),
          directionGroup('vertical', [
            commandId('sheetSettingGridLine'),
            commandId('sheetSettingHeaders'),
          ]),
        ]),
      ],
    },
    { class: 'rb-sheet-settings' },
  ),
];
