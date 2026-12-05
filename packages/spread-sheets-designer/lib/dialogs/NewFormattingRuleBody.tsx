import type { FC } from 'react';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import { T } from './t.ts';
import { uiKey } from '../resolve.ts';
import { CfRuleTypeList } from './CfRuleTypeList.tsx';
import { ParkedClipboardEditors } from './custom-widgets.tsx';
import type { Props } from './cf-dialog-props.ts';
import { CF_RULE_TYPES } from './cf-rule-catalog.ts';
import { cfEditorCaption } from './cf-editor-captions.ts';
import { CfValueRuleEditor } from './CfValueRuleEditor.tsx';
import { CfStyleRuleEditor } from './CfStyleRuleEditor.tsx';

/** The body of the "New Formatting Rule" dialog. The reference lays it out on a fixed frame, so the geometry
 * (frame size per rule type / format style, row positions) lives in the "tranche 6" block of `styles.css`,
 * keyed by `data-cf-type` / `data-cf-format`; the wrappers of the description box are `display: contents`. */
export const NewFormattingRuleBody: FC<Props> = ({
  designer,
  data,
  update,
}) => {
  const surface = useDialogSurfaceStyle();
  const type = Math.max(
    0,
    Math.min(CF_RULE_TYPES.length - 1, Number(data.type ?? 0)),
  );
  const format =
    type === 0 ? String(data.valueFormat ?? '2-Color Scale') : undefined;
  return (
    <div
      className="gc-cf-rule-dialog"
      style={surface}
      data-cf-type={type}
      data-cf-format={format}
    >
      {/* The reference shows plain 12 px/400 lines here (no bold), the list inside a 1 px box and the rule
       * description inside a box whose first line names the kind of rule being edited. */}
      <span className="gc-dialog-text gc-cf-types-label">
        {T('selectARuleType', 'Select a Rule Type:')}
      </span>
      <CfRuleTypeList
        labels={CF_RULE_TYPES.map((label) => T(uiKey(label), label) || label)}
        selected={type}
        onSelect={(index) => update('type', index)}
      />
      <span className="gc-dialog-text gc-cf-desc-label">
        {T('editTheRuleDescription', 'Edit the Rule Description:')}
      </span>
      <div className="gc-cf-rule-desc-wrap">
        <fieldset className="gc-cf-rule-description gc-designer-label-container">
          <div className="gc-cf-editor-typename">{cfEditorCaption(type)}</div>
          {type === 0 && (
            <CfValueRuleEditor
              designer={designer}
              data={data}
              update={update}
            />
          )}
          <CfStyleRuleEditor
            designer={designer}
            data={data}
            update={update}
            type={type}
          />
        </fieldset>
      </div>
      <ParkedClipboardEditors />
    </div>
  );
};
