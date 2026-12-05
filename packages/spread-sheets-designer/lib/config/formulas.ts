import type { IButtonGroup, ICommandGroup } from '../types.ts';
import {
  commandId,
  directionGroup,
  dropdown,
  buttonGroup,
} from './builders.ts';

const formulaFunctionGroups: ICommandGroup = {
  children: [
    dropdown('formulaAutoSum', [
      commandId('sum'),
      commandId('average'),
      commandId('countNumbers'),
      commandId('max'),
      commandId('min'),
    ]),
    commandId('formulaFinancial'),
    commandId('logicalFormula'),
    commandId('formulaText'),
    commandId('formulaDateTime'),
    commandId('formulaLookupReference'),
    commandId('formulaMathTrig'),
    commandId('moreFunctions'),
  ],
};
export const formulasGroups: IButtonGroup[] = [
  buttonGroup('Functions', 'ribbon-button-insertfunction', {
    commands: [commandId('insertFunction')],
  }),
  buttonGroup(
    'Functions Library',
    'ribbon-thumbnail-functions',
    formulaFunctionGroups,
  ),
  buttonGroup(
    'Names',
    'ribbon-thumbnail-names',
    { commands: [commandId('nameManager')] },
    { visibleWhen: '!ReportSheetActive' },
  ),
  buttonGroup(
    'Formula Auditing',
    'ribbon-thumbnail-formula-auditing',
    {
      direction: 'vertical',
      commands: [
        commandId('showFormulas'),
        commandId('showFormulaEditorPanel'),
      ],
    },
    { class: 'rb-formula-auditing' },
  ),
  buttonGroup(
    'Calculation',
    'ribbon-thumbnail-formula-calculation',
    {
      children: [
        directionGroup('horizontal', [
          dropdown('calculationOptionsPanel', [
            commandId('calculationOptionAutomatic'),
            commandId('calculationOptionPartial'),
            commandId('calculationOptionManual'),
          ]),
          directionGroup('vertical', [
            commandId('calculateNow'),
            commandId('calculateSheet'),
          ]),
        ]),
      ],
    },
    { visibleWhen: '!ReportSheetActive', class: 'rb-formula-calculation' },
  ),
];
