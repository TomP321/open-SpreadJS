import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  beginFormatStylePick,
  takeFormatStyleTarget,
  styleFromFormatData,
} from '../dialogs/style-bridge.ts';
import { buildFormatData } from '../designer-dialogs.ts';
import { FORMAT_TEMPLATE } from './templates.ts';
import { openRuleDraft } from './rule-dialog.ts';

/** "Custom Format..." inside a quick dialog: the Format Cells pick owned by the draft. */
export function pickConditionalQuickRuleStyle(designer: Designer): void {
  const draft = designer._conditionalRuleDraft;
  if (!draft) return;
  // The dialog draft owns the style record, exposed through open string-keyed bindings.
  const data = beginFormatStylePick(
    {
      onOk: (style) => finishRuleStylePick(designer, style),
      onCancel: () => finishRuleStylePick(designer, undefined),
    },
    buildFormatData(designer),
    draft.data.style as Record<string, unknown> | undefined,
  );
  designer.showDialog(
    FORMAT_TEMPLATE,
    data,
    (submitted) => {
      const target = takeFormatStyleTarget();
      target?.onOk(styleFromFormatData(submitted));
    },
    () => {
      takeFormatStyleTarget()?.onCancel?.();
    },
  );
}

/* ------------------------------------------------------- Format... round-trip --- */

/** Format... inside the rule dialog: the Format Cells pick owned by the draft. */
export function editConditionalRuleStyle(designer: Designer): void {
  const draft = designer._conditionalRuleDraft;
  if (!draft) return;
  // The dialog draft owns the style record, exposed through open string-keyed bindings.
  const data = beginFormatStylePick(
    {
      onOk: (style) => finishRuleStylePick(designer, style),
      onCancel: () => finishRuleStylePick(designer, undefined),
    },
    buildFormatData(designer),
    draft.data.style as Record<string, unknown> | undefined,
  );
  designer.showDialog(
    FORMAT_TEMPLATE,
    data,
    (submitted) => {
      const target = takeFormatStyleTarget();
      target?.onOk(styleFromFormatData(submitted));
    },
    () => {
      takeFormatStyleTarget()?.onCancel?.();
    },
  );
}

/** Puts the picked style into the draft and re-opens the dialog that owns it. */
function finishRuleStylePick(
  designer: Designer,
  style: Record<string, unknown> | undefined,
): void {
  const draft = designer._conditionalRuleDraft;
  if (!draft) return;
  if (style) draft.data = { ...draft.data, style };
  openRuleDraft(designer, draft);
}
