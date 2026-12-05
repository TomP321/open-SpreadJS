import type { DesignerApi as Designer } from '../designer-api.ts';
import type { FC } from 'react';
import { theme, Flex } from 'antd';
import { StyleNameField } from './StyleNameField.tsx';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { T } from './t.ts';
import { StyleElementList } from './StyleElementList.tsx';
import { StyleElementActions } from './StyleElementActions.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import { TABLE_STYLE_ELEMENTS } from './table-style-elements.ts';
import type { TableElementStyle } from './table-element-style.ts';
import type { PreviewTheme } from './table-preview-paint.ts';
import { TablePreview } from './TablePreview.tsx';

/** Preview size in control heights: 121 x 101 px at the default 24 px control height (reference). */
const PREVIEW_W = 121 / 24;
const PREVIEW_H = 101 / 24;

interface Props {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

export const NewTableStyleBody: FC<Props> = ({ designer, data, update }) => {
  const { token } = theme.useToken();
  const element =
    TABLE_STYLE_ELEMENTS[Math.max(0, Number(data.element ?? 0))] ??
    TABLE_STYLE_ELEMENTS[0];
  // The theme command supplies element styles and stripe sizes in the dynamic draft.
  const styles = (data.styles ?? {}) as Record<string, TableElementStyle>;
  // Stripe size entries are numeric in that theme draft.
  const sizes = (data.sizes ?? {}) as Record<string, number>;
  const preview: PreviewTheme = { styles, sizes };
  return (
    <Flex
      vertical
      gap="middle"
      className="gc-table-style-dialog"
      style={{ minWidth: 0 }}
    >
      <StyleNameField
        inputId="gc-table-style-name-input"
        value={String(data.name ?? '')}
        onChange={(value) => update('name', value)}
      />
      <Flex gap="middle" wrap align="start">
        <Flex
          vertical
          style={{ flex: `1 1 ${token.controlHeight * 10}px`, minWidth: 0 }}
        >
          <TemplateGroupBox
            className="gc-table-style-elements"
            label={T('tableElement', 'Table Element:')}
          >
            <StyleElementList
              label={T('tableElement', 'Table Element:')}
              elements={TABLE_STYLE_ELEMENTS}
              selected={Number(data.element ?? 0)}
              styles={styles}
              onSelect={(index) => update('element', index)}
            />
            <StyleElementActions
              onFormat={() => designer.editTableStyleElement(element.key)}
              onClear={() => designer.clearTableStyleElement(element.key)}
            />
          </TemplateGroupBox>
        </Flex>
        <Flex
          vertical
          gap="small"
          className="gc-table-style-right"
          style={{ flex: `1 1 ${token.controlHeight * 5}px`, minWidth: 0 }}
        >
          <TemplateGroupBox
            className="gc-table-style-preview"
            label={T('preview2', 'Preview')}
          >
            <Flex style={{ overflow: 'auto' }}>
              <TablePreview
                theme={preview}
                selected={element.key}
                width={Math.round(token.controlHeight * PREVIEW_W)}
                height={Math.round(token.controlHeight * PREVIEW_H)}
              />
            </Flex>
          </TemplateGroupBox>
          {element.stripe && (
            <TemplateGroupBox
              className="gc-table-style-stripe"
              label={T('stripeSize', 'Stripe Size')}
            >
              <DialogCombo
                className="gc-table-style-stripe-size"
                ariaLabel="Stripe Size"
                value={String(sizes[element.stripe] ?? 1)}
                options={[1, 2, 3, 4, 5, 6, 7].map((value) => ({
                  text: String(value),
                  value,
                }))}
                onChange={(next) =>
                  update(`sizes.${element.stripe}`, Number(next))
                }
              />
            </TemplateGroupBox>
          )}
        </Flex>
      </Flex>
    </Flex>
  );
};
