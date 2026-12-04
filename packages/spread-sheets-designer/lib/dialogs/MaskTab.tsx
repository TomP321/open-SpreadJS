import { type FC } from 'react';
import { Input as AntInput, Flex, theme } from 'antd';
import { getResources, resolveText, uiKey } from '../resolve.ts';
import { FormatCheck as Check } from './FormatCheck.tsx';
import { FormatOptionList } from './FormatOptionList.tsx';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { T } from './t.ts';
import { Label } from './FormatLabel.tsx';

/* Mask tab — official structure: Settings (Pattern textarea + Pattern Example table) and
 * Optional (placeholder, exclusions), with the recognized-keyword reference table.
 * Labels transcribed from the running trial UI. */
const MASK_KEYWORDS = [
  ['a', 'Represents an alphabet'], ['A', 'Represents an uppercase alphabet'], ['0', 'Represents a number'],
  ['()', 'Indicates that any of the strings in () will match'], ['[', 'Used within () and acts as a delimiter between strings'],
  [']', 'For combining the keywords and literals as a whole'], ['\\', 'Represents the escape character'],
  ['*', 'Represents any character'], ['{a}', 'Represents a repeats'], ['{a,m}', 'Represents from a to m repeats'],
  ['{,m}', 'Represents up to m repeats'], ['{a,}', 'Represents at least a repeats'],
  ['y', 'Represents the year'], ['M', 'Represents the month'], ['d', 'Represents the day'],
  ['H', 'Represents the 24-hour'], ['h', 'Represents the hour'], ['m', 'Represents the minute'], ['s', 'Represents the second'],
];

const MASK_EXAMPLES = [
  ['Email', '[a-z0-9_\\.-]+@[a-z0-9_\\.]+\\.[a-z]{2,4}'], ['Decimal', '[+|-]?(([0-9]{1,})\\.([0-9]{1,}))|([0-9]{1,})'],
  ['Id-Card', '000-99-9999'], ['Date', 'yyyy-MM-dd'], ['Time', 'hh:mm:ss tt'], ['Phone', '0(1\\-)?(3[4-5])?0(31\\-0)(4)'],
];

export const MaskTab: FC = () => {
  const { data, update } = useFormatDialogContext();
  const { token } = theme.useToken();
  const pattern = String(data.maskPattern ?? '');
  const placeholder = String(data.maskPlaceholder ?? '');
  return (
    <div className="gc-format-mask-layout">
      <div className="gc-format-mask-left">
        <fieldset><legend>{T('settings', 'Settings')}</legend>
          <Label text={T('pattern', 'Pattern')} /><AntInput.TextArea className="gc-format-mask-pattern" autoSize={{ minRows: 2 }} aria-label={T('pattern', 'Pattern')} value={pattern} onChange={(event) => update('maskPattern', event.target.value)} />
          {/* TASK 146 (format-cells tab "Mask"): the trial keeps a hidden list-editor textarea
           * right after the Pattern field and another in the Keyword List panel. */}
          <textarea className="gc-format-hidden-editor" tabIndex={-1} readOnly value="" />
          <Label text={T('patternExample', 'Pattern Example')} />
          <FormatOptionList className="gc-format-mask-examples" label={T('patternExample', 'Pattern Example')} height={token.controlHeight * 4}
            options={pattern ? MASK_EXAMPLES.filter(([name]) => String(name).toLowerCase().includes(pattern.toLowerCase())).map(([name, example]) => ({
              key: name, label: (resolveText(`\${res.maskExamples.${uiKey(name)}}`, getResources()) || name) + " " + example,
              content: <Flex gap="small"><span>{resolveText(`\${res.maskExamples.${uiKey(name)}}`, getResources()) || name}</span><span>{example}</span></Flex>,
            })) : []} />
        </fieldset>
        <fieldset><legend>{T('optional', 'Optional')}</legend>
          <Label text={T('placeholder', 'Placeholder')} /><AntInput size="small" className="gc-format-mask-placeholder" type="text" aria-label={T('placeholder', 'Placeholder')} value={placeholder} onChange={(event) => update('maskPlaceholder', event.target.value)} />
          <Check text={T('excludeLiteral', 'Exclude Literal')} checked={!!data.maskExcludeLiteral} onChange={(v) => update('maskExcludeLiteral', v)} />
          <Check text={T('excludePlaceholder', 'Exclude Placeholder')} checked={!!data.maskExcludePlaceholder} onChange={(v) => update('maskExcludePlaceholder', v)} />
        </fieldset>
      </div>
      <fieldset className="gc-format-mask-keywords"><legend>{T('keywordList', 'Keyword List')}</legend>
        <textarea className="gc-format-hidden-editor" tabIndex={-1} readOnly value="" />
        <FormatOptionList className="gc-format-mask-keywords-list" listbox label={T('keywordList', 'Keyword List')} height={token.controlHeight * 9}
          options={pattern ? MASK_KEYWORDS.filter(([keyword]) => pattern.includes(keyword)).map(([keyword, description]) => ({
            key: keyword, label: keyword + " " + description, content: <Flex gap="small"><span>{keyword}</span><span>{description}</span></Flex>,
          })) : []} />
      </fieldset>
    </div>
  );
};
