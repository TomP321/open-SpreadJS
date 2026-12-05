import { Flex, Typography, type GlobalToken } from 'antd';
import type { TextToColumnsData } from '../data-engine.ts';
import type { BodyProps } from './data-dialog-props.ts';
import { CustomRadioGroup } from './custom-widgets.tsx';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { TemplateRadio } from './TemplateRadio.tsx';
import { paintCanvas } from './paint-preview-canvas.ts';
import { T } from './t.ts';

export function renderTextColumnSource(
  data: BodyProps['data'],
  update: BodyProps['update'],
  wizard: TextToColumnsData,
  texts: string[],
  token: GlobalToken,
) {
  /* TASK 160 (TASK 158 residual; trial probe `.probe/t160/t2c-official-dom.json`): the trial hosts
   * its step-1 preview in an embedded mini-sheet CANVAS too (`text-to-column-step1-preview` is a
   * canvas host — its innerText exposes no preview text nodes), so we paint the same lines
   * (row-number gutter + text at 16 px pitch) on a canvas. */
  const previewHeight = Math.max(
    token.controlHeight * 4,
    Math.ceil(
      Math.min(30, texts.length) * token.fontSize * token.lineHeight +
        token.paddingXXS,
    ),
  );
  const paintFirstPreview = (canvas: HTMLCanvasElement | null): void => {
    if (!canvas) return;
    paintCanvas(canvas, (ctx) => {
      ctx.font = `${token.fontSize}px ${token.fontFamily}`;
      ctx.fillStyle = token.colorText;
      ctx.textBaseline = 'top';
      texts.slice(0, 30).forEach((text, index) => {
        const rowNumber = (Number(wizard.region?.row) || 0) + index + 1;
        ctx.textAlign = 'right';
        ctx.fillText(
          String(rowNumber),
          20,
          index * token.fontSize * token.lineHeight + token.paddingXXS,
        );
        ctx.textAlign = 'left';
        ctx.fillText(
          String(text),
          28,
          index * token.fontSize * token.lineHeight + token.paddingXXS,
        );
      });
    });
  };
  return (
    <>
      {/* TASK 152 (`.probe/t152/dom.json`, `t2csteps-official.json`, `detail-official-*.json`):
       * the trial's step 1 is a `gc-designer-label-container` field set with the description
       * line "Choose the file type that matches your data." and a two-column set: the radio
       * column (`div[role=radiogroup].gc-radio-group`, native `input.gc-radio-button` 16x14 +
       * label sibling, 24px pitch) at x=30 and the hint column at x=111.7 (text at 136.7).
       * Ours used bare 13x13 inputs with the hint inline, so no row, radio or hint landed
       * where the trial's does — and the radios were not the trial's Tab stops. */}
      <div className="gc-t2c-type-wrap">
        <TemplateGroupBox
          className="gc-t2c-type"
          label={T('originalDataType', 'Original data type')}
        >
          <Typography.Text>
            {T(
              'chooseTheFileTypeThatMatchesYourData',
              'Choose the file type that best describes your data:',
            )}
          </Typography.Text>
          <Flex wrap gap="small" className="gc-t2c-type-cols">
            <div className="gc-t2c-radio-col">
              {/* TASK 152 round 7: the trial wraps step 1's pair in a real radiogroup box
               * (radiogroup:Delimited 82x48 @30,123) — same widget class as step 3's. */}
              <CustomRadioGroup className="gc-t2c-format-radios">
                <TemplateRadio
                  label={T('delimited', 'Delimited')}
                  checked={data.mode === 'Delimited'}
                  onSelect={() => update('mode', 'Delimited')}
                />
                <TemplateRadio
                  label={T('fixedWidth', 'Fixed width')}
                  checked={data.mode === 'Fixed width'}
                  onSelect={() => update('mode', 'Fixed width')}
                />
              </CustomRadioGroup>
            </div>
            <Flex
              vertical
              gap="small"
              className="gc-t2c-hint-col"
              style={{ flex: `1 1 ${token.controlHeight * 8}px`, minWidth: 0 }}
            >
              <div>
                {T(
                  'charactersSuchAsCommasOrTabsSeparateEachField',
                  '-Characters such as commas or tabs separate each field.',
                )}
              </div>
              <div>
                {T(
                  'fieldsAreAlignedInColumnsWithSpacesBetweenEachField',
                  '-Fields are aligned in columns with spaces between each field.',
                )}
              </div>
            </Flex>
          </Flex>
        </TemplateGroupBox>
      </div>
      <Typography.Text>
        {T('previewOfSelectedData', 'Preview of selected data:')}
      </Typography.Text>
      <div
        className="gc-t2c-preview gc-t2c-step1-preview text-to-column-step1-preview"
        style={{
          border: `${token.lineWidth}px solid ${token.colorBorder}`,
          borderRadius: token.borderRadius,
          overflow: 'auto',
          maxHeight: token.controlHeight * 4,
        }}
      >
        {/* TASK 108 (trial probe): the gutter numbers are the sheet's real row numbers — now
         * painted (TASK 160) instead of DOM text, like the trial's canvas preview. */}
        <canvas
          ref={paintFirstPreview}
          className="gc-t2c-preview-canvas"
          data-h={previewHeight}
          style={{ width: '100%', height: previewHeight, display: 'block' }}
        />
      </div>
    </>
  );
}
