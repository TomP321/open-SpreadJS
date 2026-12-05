import type { SettingTab } from './types.ts';
import { sr, check, num } from './field-builders.ts';
import { REFERENCE_STYLE } from './field-options.ts';

export const spreadCalculationTab: SettingTab = {
  key: 'calculation',
  text: sr('calculation'),
  layout: { column: 703, label: 134, editor: 46, row: 30 },
  rows: [
    {
      groups: [
        {
          // `Reference Style` sits where the other tabs put their group title.
          title: sr('referenceStyle'),
          fields: [
            {
              key: 'referenceStyle',
              kind: 'radio',
              label: '',
              options: REFERENCE_STYLE,
              columns: 1,
            },
            check('incrementalCalculation', sr('incrementalCalculation')),
            check('calcOnDemand', sr('calcOnDemand')),
            check('iterativeCalculation', sr('iterativeCalculation')),
            num(
              'iterativeCalculationMaximumIterations',
              sr('iterativeCalculationMaximumIterations'),
              { min: 1, max: 32767 },
            ),
            num(
              'iterativeCalculationMaximumChange',
              sr('iterativeCalculationMaximumChange'),
            ),
          ],
        },
      ],
    },
  ],
};
