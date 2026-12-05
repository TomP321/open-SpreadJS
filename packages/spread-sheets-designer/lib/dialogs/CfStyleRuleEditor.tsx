import type { FC } from 'react';
import { T } from './t.ts';
import { uiKey } from '../resolve.ts';
import { PageSetupSpinner } from './PageSetupSpinner.tsx';
import { ValidationCheckbox } from './ValidationCheckbox.tsx';
import { CELL_STATE_TYPES } from './CellStatesDialogs.tsx';
import type { Props } from './cf-dialog-props.ts';
import { CF_OPERATORS, OPERATOR_KEYS } from './cf-rule-catalog.ts';
import { Sel } from './CfSelect.tsx';
import { FormatButton } from './CfFormatButton.tsx';
import { CfRangeInput } from './CfRangeInput.tsx';

interface CfStyleRuleEditorProps extends Props {
  type: number;
}

export const CfStyleRuleEditor: FC<CfStyleRuleEditorProps> = ({
  designer,
  data,
  update,
  type,
}) => {
  // The rule template stores a style record in its dynamic draft.
  const style = (data.style ?? undefined) as
    Record<string, unknown> | undefined;
  const num = (key: string, fallback: number): number =>
    Number(data[key] ?? fallback);
  const text = (key: string): string => String(data[key] ?? '');
  // TASK 152: the trial's value/formula fields carry the DIALOG TITLE as their accessible name
  // (aria "New Formatting Rule" — the battery keys `input:text:New Formatting Rule`).
  const title = String(data.dialogTitle ?? 'New Formatting Rule');
  return (
    <>
      {type === 1 && (
        /* TASK 152 (domp cfT1): trial row at y=341 in the 675px dialog: the "Cell Value" combo is
         * the FIRST combo (aria `type`, 140 wide @20), then the operator combo (aria `operator`,
         * 160 @170), then two value range-selects (140 wide @340/@515, inputs 114x16 + 22x22
         * picker buttons) with a plain "and" label between them (@480). */
        <div className="gc-cf-editor gc-cf-editor-contain">
          <Sel
            className="gc-cf-type-combo"
            ariaLabel="type"
            value={String(num('cellValueType', 1))}
            options={[
              { text: T('cellValue', 'Cell Value'), value: '1' },
              { text: T('formula2', 'Formula'), value: '2' },
            ]}
            onChange={(next) => update('cellValueType', Number(next))}
          />
          <Sel
            className="gc-cf-operator-combo"
            ariaLabel="operator"
            value={String(num('operator', 6))}
            options={CF_OPERATORS.map((item) => ({
              text:
                T(OPERATOR_KEYS[item.label] ?? uiKey(item.label), item.label) ||
                item.label,
              value: item.value,
            }))}
            onChange={(next) => update('operator', Number(next))}
          />
          <CfRangeInput
            className="gc-cf-range1"
            title={title}
            value={text('value1')}
            onChange={(next) => update('value1', next)}
          />
          {Number(data.operator ?? 6) <= 7 && (
            <>
              <span className="gc-cf-and">{T('and2', 'and')}</span>
              <CfRangeInput
                className="gc-cf-range2"
                title={title}
                value={text('value2')}
                onChange={(next) => update('value2', next)}
              />
            </>
          )}
          <FormatButton designer={designer} style={style} />
        </div>
      )}
      {type === 2 && (
        /* TASK 152 (domp cfT2 / fc battery): combo aria `type` 100 wide @20,346; rank numeric
         * field (trial: transparent 82x23 input + 18x11.5 stacked arrows @211); the trial's
         * "% of selected range" is the shared 16x19 role=checkbox box @239,349.5. */
        <div className="gc-cf-editor gc-cf-editor-rank">
          <Sel
            className="gc-cf-type-combo gc-cf-rank-combo"
            ariaLabel="type"
            value={data.isTop === false ? 'bottom' : 'top'}
            options={[
              { text: T('ruleRankTop', 'Top'), value: 'top' },
              { text: T('ruleRankBottom', 'Bottom'), value: 'bottom' },
            ]}
            onChange={(next) => update('isTop', String(next) === 'top')}
          />
          <PageSetupSpinner
            className="gc-cf-rank-spin"
            ariaLabel={T('rank', 'rank')}
            value={Number(text('rank') || 10)}
            min={1}
            max={1000}
            onChange={(v) => update('rank', String(v))}
          />
          <ValidationCheckbox
            className="gc-cf-rank-percent"
            label="% of selected range"
            checked={!!data.isPercent}
            onChange={(v) => update('isPercent', v)}
          />
          <FormatButton designer={designer} style={style} />
        </div>
      )}
      {type === 3 && (
        /* TASK 152: the trial keeps ONE combo here (aria `type`, 140 wide @20,346). */
        <div className="gc-cf-editor gc-cf-editor-average">
          <Sel
            className="gc-cf-type-combo"
            ariaLabel="type"
            value={String(data.average ?? 'above')}
            options={[
              { text: T('above', 'above'), value: 'above' },
              { text: T('below', 'below'), value: 'below' },
            ]}
            onChange={(next) => update('average', String(next))}
          />
          <span className="gc-cf-editor-note">
            {T('ruleCaptionAverageTail', 'the average for the selected range')}
          </span>
          <FormatButton designer={designer} style={style} />
        </div>
      )}
      {type === 4 && (
        /* TASK 152: the trial uses aria `type` 140 wide @20,346 (not the caption word). */
        <div className="gc-cf-editor gc-cf-editor-unique">
          <Sel
            className="gc-cf-type-combo"
            ariaLabel="type"
            value={String(data.uniqueOrDuplicate ?? 'duplicate')}
            options={[
              { text: T('duplicate', 'duplicate'), value: 'duplicate' },
              { text: T('unique', 'unique'), value: 'unique' },
            ]}
            onChange={(next) => update('uniqueOrDuplicate', String(next))}
          />
          <span className="gc-cf-editor-note">
            {T('ruleCaptionUniqueTail', 'values in the selected range')}
          </span>
          <FormatButton designer={designer} style={style} />
        </div>
      )}
      {type === 5 && (
        /* TASK 152 (domp cfT / diff): the trial's formula field is a full-width range-select
         * (input 364x16 @22,351 + 22x22 picker button @386,348), aria = the dialog title. */
        <div className="gc-cf-editor gc-cf-editor-formula">
          <CfRangeInput
            className="gc-cf-formula"
            title={title}
            value={text('formula')}
            onChange={(next) => update('formula', next)}
          />
          <FormatButton designer={designer} style={style} />
        </div>
      )}
      {type === 6 && (
        /* TASK 152: the trial exposes the rows/columns combo as aria `direction` 100 wide @20,351
         * and the state picker as a second combo aria `state` 200 wide @140,351. */
        <div className="gc-cf-editor gc-cf-editor-state">
          <Sel
            className="gc-cf-type-combo gc-cf-direction-combo"
            ariaLabel="direction"
            value={String(data.stateScope ?? 'row')}
            options={[
              { text: T('ruleScopeRow', 'row'), value: 'row' },
              { text: T('ruleScopeColumn', 'column'), value: 'column' },
            ]}
            onChange={(next) => update('stateScope', String(next))}
          />
          <Sel
            className="gc-cf-state-combo"
            ariaLabel="state"
            value={String(data.stateType ?? 1)}
            options={CELL_STATE_TYPES.map((item) => ({
              text: item.label,
              value: String(item.value),
            }))}
            onChange={(next) => update('stateType', String(next))}
          />
          <FormatButton designer={designer} style={style} />
        </div>
      )}
    </>
  );
};
