import type { IButtonGroup } from '../types.ts';
import { dir, dropdown, g } from './builders.ts';

/** Cell sparklines (trial id `sparkLineDesign`): Type / Show / Style / Group. */
export const sparklineGroups: IButtonGroup[] = [
  g(
    'Type',
    'ribbon-thumbnai-sparkline-type',
    { commands: ['lineSparkline', 'columnSparkline', 'winLossSparkline'] },
    { class: 'rb-sparkline-type' },
  ),
  g(
    'Show',
    'ribbon-thumbnail-sparkline-show',
    {
      children: [
        dir(
          'vertical',
          [
            { commands: ['showHighpoint'] },
            { commands: ['showLowPoint'] },
            { commands: ['showNegativePoint'] },
          ],
          'no-padding-top',
        ),
        dir(
          'vertical',
          [
            { commands: ['showFirstPoint'] },
            { commands: ['showLastPoint'] },
            { commands: ['showMarkers'] },
          ],
          'no-padding-top',
        ),
      ],
    },
    { class: 'rb-sparkline-show' },
  ),
  g(
    'Style',
    'ribbon-thumbnail-sparkline-style',
    {
      children: [
        dir('vertical', [
          dir(
            'vertical',
            [
              { commands: ['sparklineColor'] },
              { commands: ['sparklineMarkerColor'] },
            ],
            'gc-designer-component-vertical-no-flex',
          ),
          { commands: ['sparklineWeight'] },
        ]),
      ],
    },
    { class: 'rb-sparkline-style' },
  ),
  g(
    'Group',
    'ribbon-thumbnail-sparkline-groups',
    {
      children: [
        dir('vertical', [
          dir(
            'vertical',
            [
              { commands: ['sparklineGroup'] },
              { commands: ['sparklineUnGroup'] },
            ],
            'gc-designer-component-vertical-no-flex',
          ),
          dropdown('clearSparkline', [
            'clearSelectedSparkline',
            'clearSelectedSparklineGroups',
          ]),
        ]),
      ],
    },
    { class: 'rb-sparkline-group' },
  ),
];

/** Formula sparklines (trial id `formulaSparkLineDesign`): one Argument group. */
export const formulaSparklineGroups: IButtonGroup[] = [
  g(
    'Argument',
    'ribbon-thumbnail-argument',
    { commands: ['formulaSparklineSetting'] },
    { class: 'rb-formula-sparkline' },
  ),
];
