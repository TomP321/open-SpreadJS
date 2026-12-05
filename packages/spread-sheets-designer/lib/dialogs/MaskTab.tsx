import { type FC } from 'react';
import { Input as AntInput } from 'antd';
import { getResources, resolveText } from '../resolve.ts';
import { FormatCheck as Check } from './FormatCheck.tsx';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { T } from './t.ts';
import { Label } from './FormatLabel.tsx';
import { MaskTable } from './MaskTable.tsx';
import { MASK_EXAMPLES, MASK_KEYWORDS } from './mask-tab-data.ts';

/* Mask tab — reference structure: Settings (Pattern field + Pattern Example table), Optional
 * (placeholder, exclusions) and the always-visible Keyword List table. Group captions are a
 * legend followed by a rule, laid out by position (see the `gc-mask-*` rules in styles.css). */
export const MaskTab: FC = () => {
  const { data, update } = useFormatDialogContext();
  const pattern = String(data.maskPattern ?? '');
  const placeholder = String(data.maskPlaceholder ?? '');
  const examples = MASK_EXAMPLES.map(
    ([key, fallback, sample]) =>
      [
        resolveText(`\${res.maskExamples.${key}}`, getResources()) || fallback,
        sample,
      ] as const,
  );
  return (
    <div className="gc-format-mask-layout">
      <div className="gc-format-mask-left">
        <fieldset className="gc-label-line gc-mask-line-settings">
          <legend>{T('settings', 'Settings')}</legend>
        </fieldset>
        <Label
          className="gc-mask-label-pattern"
          text={T('pattern', 'Pattern')}
        />
        <AntInput.TextArea
          className="gc-format-mask-pattern"
          autoSize={false}
          aria-label={T('pattern', 'Pattern')}
          value={pattern}
          onChange={(event) => update('maskPattern', event.target.value)}
        />
        {/* TASK 146 (format-cells tab "Mask"): the trial keeps a hidden list-editor textarea
         * right after the Pattern field and another in the Keyword List panel. */}
        <textarea
          className="gc-format-hidden-editor"
          tabIndex={-1}
          readOnly
          value=""
        />
        <Label
          className="gc-mask-label-example"
          text={T('patternExample', 'Pattern Example')}
        />
        <MaskTable
          className="gc-format-mask-examples"
          label={T('patternExample', 'Pattern Example')}
          head={[T('name', 'Name'), T('pattern', 'Pattern')]}
          rows={examples}
        />
        <fieldset className="gc-label-line gc-mask-line-optional">
          <legend>{T('optional', 'Optional')}</legend>
        </fieldset>
        <Label
          className="gc-mask-label-placeholder"
          text={T('placeholder', 'Placeholder')}
        />
        <AntInput
          size="small"
          className="gc-format-mask-placeholder"
          type="text"
          aria-label={T('placeholder', 'Placeholder')}
          value={placeholder}
          onChange={(event) => update('maskPlaceholder', event.target.value)}
        />
        <Check
          className="gc-at-check gc-mask-check-literal"
          text={T('excludeLiteral', 'Exclude Literal')}
          checked={!!data.maskExcludeLiteral}
          onChange={(v) => update('maskExcludeLiteral', v)}
        />
        <Check
          className="gc-at-check gc-mask-check-placeholder"
          text={T('excludePlaceholder', 'Exclude Placeholder')}
          checked={!!data.maskExcludePlaceholder}
          onChange={(v) => update('maskExcludePlaceholder', v)}
        />
      </div>
      <div className="gc-format-mask-keywords">
        <fieldset className="gc-label-line">
          <legend>{T('keywordList', 'Keyword List')}</legend>
        </fieldset>
        <textarea
          className="gc-format-hidden-editor"
          tabIndex={-1}
          readOnly
          value=""
        />
        <MaskTable
          className="gc-format-mask-keywords-list"
          label={T('keywordList', 'Keyword List')}
          head={[T('keyword', 'Keyword'), T('explanation', 'Explanation')]}
          rows={MASK_KEYWORDS}
        />
      </div>
    </div>
  );
};
