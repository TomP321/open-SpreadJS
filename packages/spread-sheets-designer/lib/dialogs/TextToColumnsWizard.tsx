import { renderTextColumnFormats } from './renderTextColumnFormats.tsx';
import { renderFixedWidthColumns } from './renderFixedWidthColumns.tsx';
import { renderDelimitedColumns } from './renderDelimitedColumns.tsx';
import { renderTextColumnSource } from './renderTextColumnSource.tsx';
import { T } from './t.ts';
import { type FC, useMemo } from 'react';
import type { BodyProps } from './data-dialog-props.ts';
import {
  type TextToColumnsData,
  splitRows,
  type TextColumnFormat,
} from '../data-engine.ts';
import { theme, Flex, Typography } from 'antd';
import { readColumnTexts } from './text-to-columns-selection.ts';
import { ParkedClipboardEditors } from './custom-widgets.tsx';

/** TASK 152: the wizard's footer buttons live on the template (the trial's footer is a sibling of
 * the dialog content); they change the step AND the trial's step title in one shot. */
export function textToColumnsStep(
  update: (path: string, value: unknown) => void,
  step: number,
): void {
  update('step', step);
  update(
    'dialogTitle',
    T(
      'textToColumnsWizardStep',
      'Convert Text to Columns Wizard - Step {0} of 3',
    ).replace('{0}', String(step)),
  );
}

function renderWizardIntro(step: number, data: BodyProps['data']) {
  if (step === 1) {
    // Two block lines, the first as one text run (reference).
    const mode =
      String(data.mode) === 'Delimited'
        ? T('delimited', 'Delimited')
        : T('fixedWidth', 'Fixed width');
    return (
      <>
        <span className="gc-t2c-intro-line">{`${T('theTextWizardHasDeterminedThatYourDataIs', 'The Text Wizard has determined that your data is')} ${mode}.`}</span>
        <span className="gc-t2c-intro-line">
          {T(
            'ifThisIsCorrectChooseNextOrChooseTheDataTypeThatBestDescribesYourData',
            'If this is correct, choose Next, or choose the data type that best describes your data.',
          )}
        </span>
      </>
    );
  }
  if (step === 2) {
    const delimited = String(data.mode) === 'Delimited';
    const target = delimited
      ? T('theDelimitersYourDataContains', 'the delimiters your data contains')
      : T('fieldWidthsColumnBreaks', 'field widths (column breaks)');
    if (delimited) {
      // One text run (reference): it wraps inside the 520 px line like the reference's.
      return (
        <>{`${T('thisScreenLetsYouSet', 'This screen lets you set')} ${target}. ${T('youCanSeeHowYourTextIsAffectedInThePreviewBelow', 'You can see how your text is affected in the preview below.')}`}</>
      );
    }
    return (
      <>
        {T('thisScreenLetsYouSet', 'This screen lets you set')} {target}.<br />
        {T('linesSignifyAColumnBreak', 'Lines signify a column break.')}
        <br />
        {T(
          'toCREATEABreakLineClickAtTheDesiredPosition',
          'To CREATE a break line, click at the desired position.',
        )}
        <br />
        {T(
          'toDELETEABreakLineDoubleClickOnTheLine',
          'To DELETE a break line, double click on the line.',
        )}
        <br />
        {T(
          'toMOVEABreakLineClickAndDragIt',
          'To MOVE a break line, click and drag it.',
        )}
      </>
    );
  }
  return (
    <>
      {T(
        'thisScreenLetsYouSelectEachColumnAndSetTheDataFormat',
        'This screen lets you select each column and set the Data Format.',
      )}
    </>
  );
}

export const TextToColumnsWizard: FC<BodyProps> = ({
  designer,
  data,
  update,
}) => {
  // The wizard selection builder seeds the model and UI fields in dynamic DialogData.
  const wizard = data as TextToColumnsData & {
    step: number;
    selectedColumn: number;
    advancedOpen?: boolean;
  };
  const step = Number(data.step ?? 1);
  const { token } = theme.useToken();
  const texts = useMemo(() => readColumnTexts(designer, wizard.region), [data]);
  const fields = useMemo(() => {
    const split = splitRows(wizard, texts);
    const width = split.reduce((max, row) => Math.max(max, row.length), 1);
    return split.map((row) =>
      Array.from({ length: width }, (_, index) => row[index] ?? ''),
    );
  }, [data, texts]);
  const formats: TextColumnFormat[] = wizard.formats ?? [
    { format: 'General', dateType: 'MDY' },
  ];
  return (
    <Flex
      vertical
      gap="small"
      className="gc-text-to-columns"
      data-testid="text-to-columns-wizard"
      data-step={step}
      data-mode={String(data.mode ?? 'Delimited')}
    >
      {/* TASK 152 (battery T2C step1 controls): the trial hosts the shared cell-clipboard pair
       * (166x36 + 164x34 textareas parked at the viewport origin) in the wizard too. */}
      <ParkedClipboardEditors second />
      <Typography.Text className="gc-t2c-intro">
        {renderWizardIntro(step, data)}
      </Typography.Text>
      {step === 1 && renderTextColumnSource(data, update, wizard, texts, token)}
      {step === 2 &&
        String(data.mode) === 'Delimited' &&
        renderDelimitedColumns(wizard, update, fields, token)}
      {step === 2 &&
        String(data.mode) === 'Fixed width' &&
        renderFixedWidthColumns(wizard, update, texts)}
      {step === 3 &&
        renderTextColumnFormats(
          designer,
          data,
          update,
          wizard,
          formats,
          fields,
          token,
        )}
      {/* TASK 152: the four wizard buttons moved to the dialog's real footer (the trial's
       * `.gc-designer-dialog-footer` is a SIBLING of the content at y=478 — our body footer sat
       * in the content flow at y=357, so the whole bottom block was 121px high). The step
       * gating (Back disabled on step 1, Next on step 3, green paint on Finish at step 3) lives
       * on the template buttons (`disabledWhen` / `primaryWhen`). */}
    </Flex>
  );
};
