import type { IButtonGroup } from '../types.ts';
import {
  commandId,
  directionGroup,
  dropdown,
  buttonGroup,
} from './builders.ts';

export const viewGroups: IButtonGroup[] = [
  buttonGroup(
    'Show/Hide',
    'ribbon-thumbnail-showhide',
    {
      children: [
        directionGroup('horizontal', [
          directionGroup('vertical', [
            commandId('showHideRowHeader'),
            commandId('showHideColumnHeader'),
          ]),
          directionGroup('vertical', [
            commandId('showHideVGridLine'),
            commandId('showHideHGridLine'),
          ]),
          directionGroup('vertical', [
            commandId('showHideTabStrip'),
            commandId('showHideNewTab'),
          ]),
          directionGroup('vertical', [
            dropdown('focusCell', [
              commandId('focusCellMenuItem'),
              dropdown('focusCellColor', [commandId('focusCellColorPicker')]),
              commandId('focusCellShowAutoHighlight'),
            ]),
          ]),
        ]),
      ],
    },
    { class: 'rb-showhide' },
  ),
  buttonGroup('Zoom', 'ribbon-thumbnail-zoom', {
    commands: [
      commandId('zoom'),
      commandId('zoomDefault'),
      commandId('zoomSelection'),
    ],
  }),
  buttonGroup('Viewport', 'ribbon-thumbnail-viewport', {
    children: [
      directionGroup('horizontal', [
        dropdown('viewportFreezePanes', [
          commandId('freezePanes'),
          commandId('freezeTopRow'),
          commandId('freezeFirstColumn'),
          commandId('freezeBottomRow'),
          commandId('freezeLastColumn'),
        ]),
        commandId('unfreezePanes'),
      ]),
    ],
  }),
  buttonGroup(
    'Pane',
    'ribbon-thumbnail-chart-alt-text',
    { commands: [commandId('selectionPaneButton')] },
    { visibleWhen: '!ReportSheetActive' },
  ),
  buttonGroup('Command Palette', '', {
    children: [
      directionGroup('horizontal', [commandId('commandPaletteButton')]),
    ],
  }),
];
