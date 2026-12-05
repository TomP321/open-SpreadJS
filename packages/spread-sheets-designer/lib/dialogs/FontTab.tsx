import { type FC } from 'react';
import { Input as AntInput, Flex, theme } from 'antd';
import { FormatSelect as Select } from './FormatSelect.tsx';
import { FormatCheck as Check } from './FormatCheck.tsx';
import { FormatOptionList } from './FormatOptionList.tsx';
import { useFormatDialogContext } from './format-dialog-context.ts';
import { T } from './t.ts';
import { fmt, displayName } from './format-labels.ts';
import { paletteColor } from './palette-colors.ts';
import { ColorDropdown } from './FormatColorDropdown.tsx';
import {
  FONT_LISTS,
  FONT_STYLES,
  FONT_SIZES,
  UNDERLINE_ITEMS,
  type FontState,
  readFontState,
} from './font-tab-data.ts';

export const FontTab: FC = () => {
  const { data, update, designer } = useFormatDialogContext();
  const { token } = theme.useToken();
  const state = readFontState(data);
  const gc = designer.gc;
  // Like the trial, OK writes only the font members the user actually touched on this tab.
  const edit = (patch: Partial<FontState>): void => {
    const touched = [
      ...new Set([...(state.touched ?? []), ...Object.keys(patch)]),
    ];
    update('font', { ...state, ...patch, touched });
  };
  const previewFont = `${state.style.includes('Italic') ? 'italic' : 'normal'} ${state.style.startsWith('Bold') ? 'bold' : 'normal'} ${state.size || '11'}pt ${state.family || 'Calibri'}`;
  return (
    <div className="gc-format-font-layout">
      <Flex gap="small" wrap>
        <Flex vertical gap="small" className="gc-format-font-editor">
          <div className="gc-font-lbl gc-font-lbl-family">
            {fmt(designer, 'font', 'Font')}:
          </div>
          <AntInput
            size="small"
            className="gc-font-input gc-font-family-input"
            aria-label={`${fmt(designer, 'font', 'Font')}:`}
            value={state.family}
            onChange={(event) => edit({ family: event.target.value })}
            onBlur={() => undefined}
          />
          <FormatOptionList
            className="gc-font-list gc-font-family-list"
            itemClass="gc-font-list-item"
            label={`${fmt(designer, 'font', 'Font')}:`}
            height={token.controlHeight * 4}
            onSelect={(name) => edit({ family: name })}
            options={FONT_LISTS.map((name) => ({
              key: name,
              label: name,
              selected: state.family === name,
            }))}
          />
        </Flex>
        <Flex vertical gap="small" className="gc-format-font-editor">
          <div className="gc-font-lbl gc-font-lbl-style">
            {fmt(designer, 'fontStyle', 'Font style:')}
          </div>
          {/* TASK 149 (ex/fc font-style-italic/bold/bolditalic-ok, official): the trial's Font style is a
           *  list-EDITOR — typing a style is accepted and committed (probed "Italic"/"Bold Italic"). */}
          <AntInput
            size="small"
            className="gc-font-input gc-font-style-input"
            aria-label={fmt(designer, 'fontStyle', 'Font style:')}
            value={state.style}
            onChange={(event) => edit({ style: event.target.value })}
          />
          <FormatOptionList
            className="gc-font-list gc-font-style-list"
            itemClass="gc-font-list-item"
            label={fmt(designer, 'fontStyle', 'Font style:')}
            height={token.controlHeight * 4}
            onSelect={(name) => edit({ style: name })}
            options={FONT_STYLES.map((name) => ({
              key: name,
              label: displayName(designer, name),
              selected: state.style === name,
            }))}
          />
        </Flex>
        <Flex vertical gap="small" className="gc-format-font-editor">
          <div className="gc-font-lbl gc-font-lbl-size">
            {fmt(designer, 'size', 'Size:')}
          </div>
          <AntInput
            size="small"
            className="gc-font-input gc-font-size-input"
            aria-label={fmt(designer, 'size', 'Size:')}
            value={state.size}
            onChange={(event) => edit({ size: event.target.value.trim() })}
          />
          <FormatOptionList
            className="gc-font-list gc-font-size-list"
            itemClass="gc-font-list-item"
            label={fmt(designer, 'size', 'Size:')}
            height={token.controlHeight * 4}
            onSelect={(name) => edit({ size: name })}
            options={FONT_SIZES.map((name) => ({
              key: name,
              label: name,
              selected: state.size === name,
            }))}
          />
        </Flex>
      </Flex>
      <Flex gap="small" wrap>
        <Flex vertical gap="small" className="gc-format-font-detail">
          <div className="gc-font-lbl gc-font-lbl-underline">
            {fmt(designer, 'underline', 'Underline:')}
          </div>
          <Select
            className="gc-format-align-combo gc-font-underline"
            aria-label={fmt(designer, 'underline', 'Underline:')}
            value={state.underline}
            onChange={(v) => edit({ underline: Number(v) })}
            items={UNDERLINE_ITEMS.map((text, i) => ({
              text: i === 0 ? fmt(designer, 'none', text) : text,
              value: String(i),
            }))}
          />
          <fieldset className="gc-font-effects">
            <legend>{fmt(designer, 'effects', 'Effects')}</legend>
            <Check
              className="gc-font-strike gc-at-check gc-at-check-text-below"
              text={fmt(designer, 'strikethrough', 'Strikethrough')}
              checked={state.strike}
              onChange={(v) => edit({ strike: v })}
            />
          </fieldset>
        </Flex>
        <Flex vertical gap="small" className="gc-format-font-detail">
          <div className="gc-font-lbl gc-font-lbl-color">
            {fmt(designer, 'color', 'Color:')}
          </div>
          <ColorDropdown
            className="gc-font-color-dd"
            gc={gc}
            designer={designer}
            value={state.color}
            ariaLabel={fmt(designer, 'color', 'Color:')}
            onChange={(v) => edit({ color: v })}
          />
          <fieldset className="gc-font-preview-group">
            <legend>{fmt(designer, 'preview', 'Preview')}</legend>
            <div
              className="gc-font-preview"
              style={{
                font: previewFont,
                color: paletteColor(
                  gc,
                  state.color === '' ? '#000000' : state.color,
                ),
                textDecoration: state.strike ? 'line-through' : 'none',
              }}
            >
              {T('aaBbCcYyZz', 'AaBbCcYyZz')}
            </div>
          </fieldset>
        </Flex>
      </Flex>
    </div>
  );
};
