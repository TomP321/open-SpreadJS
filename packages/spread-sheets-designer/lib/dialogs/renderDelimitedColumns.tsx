import { Flex, Input, type GlobalToken } from 'antd';
import type { TextToColumnsData } from '../data-engine.ts';
import type { BodyProps } from './data-dialog-props.ts';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { ValidationCheckbox } from './ValidationCheckbox.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import { PreviewGrid } from './TextColumnPreviewGrid.tsx';
import { T } from './t.ts';

export function renderDelimitedColumns(
  wizard: TextToColumnsData,
  update: BodyProps['update'],
  fields: string[][],
  token: GlobalToken,
) {
  return (
    <>
      <Flex wrap gap="small" className="gc-t2c-columns">
        {/* TASK 152 round 7 (battery T2C step2a): the trial's delimiter/options rows are the
         * shared role=checkbox 16x19 boxes (keys checkbox:Tab/Semicolon/Comma/Space/Other at
         * x=31, 20px pitch from y=110; "Treat consecutive…" 16x19 @133,94; otherChar 30x24
         * @86,186; Text-qualifier combo 150x24 @232,123) — the native inputs we used keyed as
         * `input:checkbox` 13x13 and never matched. */}
        <TemplateGroupBox
          className="gc-t2c-delimiters"
          label={T('delimiters', 'Delimiters')}
        >
          <ValidationCheckbox
            label={T('tab', 'Tab')}
            checked={!!wizard.delimiters.tab}
            onChange={(v) =>
              update('delimiters', { ...wizard.delimiters, tab: v })
            }
          />
          <ValidationCheckbox
            label={T('semicolon', 'Semicolon')}
            checked={!!wizard.delimiters.semicolon}
            onChange={(v) =>
              update('delimiters', { ...wizard.delimiters, semicolon: v })
            }
          />
          <ValidationCheckbox
            label={T('comma', 'Comma')}
            checked={!!wizard.delimiters.comma}
            onChange={(v) =>
              update('delimiters', { ...wizard.delimiters, comma: v })
            }
          />
          <ValidationCheckbox
            label={T('space', 'Space')}
            checked={!!wizard.delimiters.space}
            onChange={(v) =>
              update('delimiters', { ...wizard.delimiters, space: v })
            }
          />
          <ValidationCheckbox
            label={T('other', 'Other')}
            checked={!!wizard.delimiters.other}
            onChange={(v) =>
              update('delimiters', {
                ...wizard.delimiters,
                other: v ? ' ' : '',
              })
            }
          />
          <Input
            style={{ width: token.controlHeight * 2 }}
            size="small"
            className="gc-t2c-other"
            type="text"
            maxLength={1}
            aria-label="otherChar"
            value={String(wizard.delimiters.other ?? '')}
            onChange={(event) =>
              update('delimiters', {
                ...wizard.delimiters,
                other: event.target.value,
              })
            }
          />
        </TemplateGroupBox>
        <Flex
          vertical
          gap="small"
          className="gc-t2c-qualifier"
          style={{ flex: '1 1 auto', minWidth: 0 }}
        >
          <ValidationCheckbox
            label={T(
              'treatConsecutiveDelimitersAsOne',
              'Treat consecutive delimiters as one',
            )}
            checked={!!wizard.consecutive}
            onChange={(v) => update('consecutive', v)}
          />
          <Flex
            wrap
            align="center"
            gap="small"
            className="gc-t2c-qualifier-row"
          >
            <span>{T('textQualifier', 'Text qualifier:')}</span>
            <DialogCombo
              className="gc-t2c-qualifier-combo"
              ariaLabel="Text qualifier:"
              value={wizard.qualifier}
              options={[
                { text: '"', value: '"' },
                { text: "'", value: "'" },
                { text: T('none2', '(none)'), value: '' },
              ]}
              onChange={(value) => update('qualifier', String(value))}
            />
          </Flex>
        </Flex>
      </Flex>
      <TemplateGroupBox
        className="gc-t2c-preview-group"
        label={T('dataPreview', 'Data preview')}
      >
        <PreviewGrid
          fields={fields.slice(0, 10)}
          breaks={undefined}
          onBreakClick={undefined}
        />
      </TemplateGroupBox>
    </>
  );
}
