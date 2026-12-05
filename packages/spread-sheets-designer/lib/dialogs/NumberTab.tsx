import { type FC } from 'react';
import { Button, Input as AntInput, Flex, theme } from 'antd';
import { resolveText, uiKey } from '../resolve.ts';
import {
  CUSTOM_CODES,
  LOCALE_ITEMS,
  SYMBOL_ITEMS,
  numberFormatterFor,
} from './number-format.ts';
import { FormatSelect as Select } from './FormatSelect.tsx';
import { FormatCheck as Check } from './FormatCheck.tsx';
import { FormatSpinner as Spinner } from './FormatSpinner.tsx';
import { FormatOptionList } from './FormatOptionList.tsx';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { T } from './t.ts';
import { cultureDecimalSeparator } from '../status-bar.tsx';
import {
  CATEGORIES,
  CATEGORY_KEYS,
  DESCRIPTIONS,
  TYPE_LISTS,
} from './number-tab-data.ts';
import {
  fmt,
  displayName,
  symbolLabel,
  plainNumberText,
} from './format-labels.ts';

export const NumberTab: FC = () => {
  const { designer, data, update } = useFormatDialogContext();
  const { token } = theme.useToken();
  const category = String(data.category ?? 'General');
  const decimals = Math.round(Number(data.decimals ?? 2));
  const separator = !!data.separator;
  const negative = Number(data.negative ?? 0);
  const symbol = Number(data.symbol ?? 1);
  const type = Number(data.type ?? 0);
  const locale = Number(data.locale ?? 0);
  const code = String(data.formatCode ?? '');
  const options = { decimals, separator, negative, symbol, type, locale };
  const formatter =
    category === 'Custom' ? code : numberFormatterFor(category, options);

  const formatPreview = (
    pattern: string | undefined,
    value: unknown,
  ): string => {
    if (pattern === undefined || pattern === '' || pattern === 'General')
      return String(value ?? '');
    try {
      const previewFormatter =
        new designer.gc.Spread.Formatter.GeneralFormatter(pattern);
      // The core's declaration uses Object, but the runtime accepts worksheet cell values.
      return String(
        previewFormatter.format(
          value as Parameters<typeof previewFormatter.format>[0],
        ),
      );
    } catch {
      return String(value ?? '');
    }
  };
  const sampleValue = data.sampleValue ?? '';
  /* TASK 156 item 7 (`.probe/t157/k12.mjs`, `k13.mjs`, `k13b.mjs`, real dialog on both sides):
   * for an EMPTY cell the trial previews the placeholder value 12345 in EVERY category —
   * General/Text → `12345`, Number → `12345.00`, Currency/Accounting → `$12,345.00`,
   * Percentage → `1234500.00%`, Scientific → `1.23E+04`, Date → `10/18/1933` (12345 as a date
   * serial), Time → `12:00:00 AM`, Fraction/Special/Custom → `12345`. */
  const previewValue =
    sampleValue === '' || sampleValue === null || sampleValue === undefined
      ? 12345
      : sampleValue;
  // TASK 122: General/Text show the plain number text with the DECIMAL separator of the
  // active culture (like the official dialog under it-IT: `1234567,891`).
  const sampleText =
    category === 'General' || category === 'Text'
      ? plainNumberText(previewValue, cultureDecimalSeparator(designer))
      : formatPreview(formatter, previewValue);

  const choose = (value: string): void => {
    // Entering Custom keeps the code currently displayed; every other category resets
    // its option widgets to the trial defaults (decimals 2, first list item, $ symbol).
    if (value === 'Custom') update('formatCode', formatter ?? '');
    update('category', value);
    update('decimals', 2);
    update('separator', false);
    update('negative', 0);
    update('symbol', 1);
    update('type', 0);
    update('locale', 0);
  };

  const hasSpinner =
    category === 'Number' ||
    category === 'Currency' ||
    category === 'Accounting' ||
    category === 'Percentage' ||
    category === 'Scientific';
  const negativeList =
    category === 'Number' || category === 'Currency' ? formatter : undefined;
  const negativeLabels =
    negativeList === undefined
      ? []
      : [0, 1, 2, 3].map((i) =>
          formatPreview(
            numberFormatterFor(category, { ...options, negative: i }),
            -1234.1,
          ),
        );
  const typeItems = TYPE_LISTS[category];
  const showDesc =
    category !== 'General' &&
    category !== 'Text' &&
    category !== 'Fraction' &&
    category !== 'Scientific';

  return (
    <div className="gc-format-number-layout">
      <Flex vertical gap="small" className="gc-format-category-column">
        <div className="gc-num-cat-label">
          {fmt(designer, 'category', 'Category:')}
        </div>
        <div className="gc-num-cat-frame">
          {/* TASK 121 (measured on the trial): every category option is its own Tab stop (`ti=0`),
           * ArrowUp/Down moves the selection (and the sample), Enter is the dialog default (OK). */}
          <FormatOptionList
            className="gc-num-cat-list"
            itemClass="gc-num-cat-item"
            listbox
            keyboard
            height={token.controlHeight * 10}
            label={fmt(designer, 'category', 'Category:')}
            onSelect={choose}
            options={CATEGORIES.map((name) => ({
              key: name,
              label: CATEGORY_KEYS[name]
                ? fmt(designer, CATEGORY_KEYS[name]!, name)
                : name,
              selected: category === name,
            }))}
          />
        </div>
      </Flex>
      <Flex vertical gap="small" className="gc-format-detail-column">
        <fieldset className="gc-num-sample">
          <legend>{fmt(designer, 'sample', 'Sample')}</legend>
          <div className="gc-num-sample-text">{sampleText}</div>
        </fieldset>
        {(category === 'General' || category === 'Text') && (
          <div className="gc-num-comment">
            {T(uiKey(DESCRIPTIONS[category]), DESCRIPTIONS[category])}
          </div>
        )}
        {hasSpinner && (
          <>
            <div className="gc-num-label gc-num-dec-label">
              {fmt(designer, 'decimalPlaces', 'Decimal places:')}
            </div>
            <Spinner
              className="gc-num-dec-spinner"
              ariaLabel={fmt(designer, 'decimalPlaces', 'Decimal places:')}
              min={0}
              max={30}
              value={decimals}
              onChange={(v) => update('decimals', v)}
            />
          </>
        )}
        {category === 'Number' && (
          <Check
            className="gc-num-sep"
            text={T('use1000Separator', 'Use 1000 Separator(,)')}
            checked={separator}
            onChange={(v) => update('separator', v)}
          />
        )}
        {(category === 'Currency' || category === 'Accounting') && (
          <>
            <div className="gc-num-label gc-num-sym-label">
              {fmt(designer, 'symbol', 'Symbol:')}
            </div>
            <Select
              className="gc-format-align-combo gc-num-sym-combo"
              value={symbol}
              onChange={(v) => update('symbol', Number(v))}
              items={SYMBOL_ITEMS.map((text, i) => ({
                text: symbolLabel(designer, text),
                value: String(i),
              }))}
            />
          </>
        )}
        {negativeList !== undefined && (
          <>
            <div className="gc-num-label gc-num-neg-label">
              {fmt(designer, 'negativeNumbers', 'Negative numbers:')}
            </div>
            <FormatOptionList
              className="gc-num-list gc-num-neg-list"
              itemClass="gc-num-list-row"
              height={token.controlHeight * 4}
              options={negativeLabels.map((label, i) => ({
                key: String(i),
                label,
                selected: negative === i,
                className: i % 2 === 1 ? 'negative-item' : undefined,
              }))}
              onSelect={(key) => update('negative', Number(key))}
            />
          </>
        )}
        {typeItems && (
          <>
            <div className="gc-num-label gc-num-type-label">
              {fmt(designer, 'type', 'Type:')}
            </div>
            <FormatOptionList
              className="gc-num-list gc-num-type-list"
              itemClass="gc-num-list-row"
              height={token.controlHeight * 4}
              options={typeItems.map((label, i) => ({
                key: String(i),
                label: T(uiKey(label), label),
                selected: type === i,
              }))}
              onSelect={(key) => update('type', Number(key))}
            />
          </>
        )}
        {(category === 'Date' ||
          category === 'Time' ||
          category === 'Special') && (
          <>
            <div className="gc-num-label gc-num-locale-label">
              {T('localeLocation', 'locale (location):')}
            </div>
            <Select
              className="gc-format-align-combo gc-num-locale-combo"
              value={locale}
              onChange={(v) => update('locale', Number(v))}
              items={LOCALE_ITEMS.map((text, i) => ({
                text: displayName(designer, text),
                value: String(i),
              }))}
            />
          </>
        )}
        {category === 'Custom' && (
          <>
            <div className="gc-num-label gc-num-type-label">
              {fmt(designer, 'type', 'Type:')}
            </div>
            <div className="gc-num-custom">
              {/* TASK 111: on a General cell the trial's Type box shows the literal `General` (our data keeps
               * an empty code so an untouched dialog still writes no change; the fallback is display-only). */}
              <AntInput
                size="small"
                className="gc-num-custom-input"
                aria-label={fmt(designer, 'type', 'Type:')}
                value={code || 'General'}
                onChange={(event) => update('formatCode', event.target.value)}
              />
              <FormatOptionList
                className="gc-num-custom-list"
                itemClass="gc-num-list-row"
                listbox
                height={token.controlHeight * 4}
                options={CUSTOM_CODES.map((item) => ({
                  key: item,
                  label: item,
                  selected: code === item,
                }))}
                onSelect={(item) => update('formatCode', item)}
              />
              <Button
                size="small"
                htmlType="button"
                className="gc-num-delete"
                disabled={!code || CUSTOM_CODES.includes(code)}
                onClick={() => update('formatCode', '')}
              >
                {resolveText('${res.delete}', designer.resources) || 'Delete'}
              </Button>
            </div>
          </>
        )}
        {showDesc && (
          <div className="gc-num-desc">
            {T(uiKey(DESCRIPTIONS[category]), DESCRIPTIONS[category])}
          </div>
        )}
      </Flex>
    </div>
  );
};
