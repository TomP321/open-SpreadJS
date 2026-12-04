import type { FC } from 'react';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { T } from './t.ts';
import { uiKey } from '../resolve.ts';
import { Flex, Typography } from 'antd';
import { CfRuleTypeList } from './CfRuleTypeList.tsx';
import { ParkedClipboardEditors } from './custom-widgets.tsx';
import type { Props } from './cf-dialog-props.ts';
import { CF_RULE_TYPES } from './cf-rule-catalog.ts';
import { CfValueRuleEditor } from './CfValueRuleEditor.tsx';
import { CfStyleRuleEditor } from './CfStyleRuleEditor.tsx';

/** The body of the "New Formatting Rule" dialog. */
export const NewFormattingRuleBody: FC<Props> = ({ designer, data, update }) => {
  const surface = useDialogSurfaceStyle();
  const type = Math.max(0, Math.min(CF_RULE_TYPES.length - 1, Number(data.type ?? 0)));
  return (
    <Flex vertical gap="small" className="gc-cf-rule-dialog" style={surface} data-cf-type={type}>
      {/* TASK 152 (`.probe/t152/dom.json`, `batt-official-*`): the trial has no field set here — a
        * plain "Select a Rule Type:" line at (14,45) 436x14, then a 1px-bordered list
        * (`.rule-type-list` 436x228 @14,64) whose `role=listbox` is (dialog−30)x210 with 28px rows
        * on a 30px pitch (2px gap) starting at x=15,y=65; the row ink is #242424, the selected row
        * #ebebeb and a hovered row #f5f5f5 (dark: #ffffff / #383838 / #3d3d3d). Ours had legends
        * instead of the label lines and 24px rows in a padded field set, so every row of the list
        * — and everything under it — sat above the trial's. */}
      <Typography.Text strong className="gc-dialog-text gc-cf-types-label">{T('selectARuleType', 'Select a Rule Type:')}</Typography.Text>
      <CfRuleTypeList labels={CF_RULE_TYPES.map((label) => T(uiKey(label), label) || label)} selected={type}
        onSelect={(index) => update('type', index)} />
      <Typography.Text strong className="gc-dialog-text gc-cf-desc-label">{T('editTheRuleDescription', 'Edit the Rule Description:')}</Typography.Text>
      <div className="gc-cf-rule-desc-wrap">
      <fieldset className="gc-cf-rule-description gc-designer-label-container">
        {/* TASK 152 (domp cfDefault): the trial's description field set opens with a plain TEXT
          * line naming the selected rule kind (dialog y=330) — no legend/fieldset of its own. */}
        <div className="gc-cf-editor-typename">{T(uiKey(CF_RULE_TYPES[type]), CF_RULE_TYPES[type]) || CF_RULE_TYPES[type]}</div>
        {type === 0 && <CfValueRuleEditor designer={designer} data={data} update={update} />}
        <CfStyleRuleEditor designer={designer} data={data} update={update} type={type} />
      </fieldset>
      </div>
      {/* TASK 152: the trial's rule-description list keeps its core clipboard editor parked at the
       * viewport origin (measured 166x36, invisible). */}
      <ParkedClipboardEditors />
    </Flex>
  );
};
