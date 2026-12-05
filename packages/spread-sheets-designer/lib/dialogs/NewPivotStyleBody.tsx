import type { DesignerApi as Designer } from '../designer-api.ts';
import type { FC } from 'react';
import { theme, Flex } from 'antd';
import { StyleNameField } from './StyleNameField.tsx';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { T } from './t.ts';
import { StyleElementList } from './StyleElementList.tsx';
import { StyleElementActions } from './StyleElementActions.tsx';
import { DialogCombo } from './DialogCombo.tsx';
import { PIVOT_STYLE_ELEMENTS } from './pivot-style-elements.ts';
import type { TableElementStyle } from './table-element-style.ts';
import type { PreviewTheme } from './table-preview-paint.ts';
import { pivotPreviewCellMatches } from './pivot-preview-grid.ts';
import { TablePreview } from './TablePreview.tsx';

interface PivotProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

export const NewPivotStyleBody: FC<PivotProps> = ({
  designer,
  data,
  update,
}) => {
  const { token } = theme.useToken();
  const element =
    PIVOT_STYLE_ELEMENTS[Math.max(0, Number(data.element ?? 0))] ??
    PIVOT_STYLE_ELEMENTS[0];
  // The theme command supplies element styles and stripe sizes in the dynamic draft.
  const styles = (data.styles ?? {}) as Record<string, TableElementStyle>;
  // Stripe size entries are numeric in that theme draft.
  const sizes = (data.sizes ?? {}) as Record<string, number>;
  const preview: PreviewTheme = {
    styles,
    sizes,
    matches: pivotPreviewCellMatches,
  };
  return (
    <Flex
      vertical
      gap="middle"
      className="gc-table-style-dialog"
      style={{ minWidth: 0 }}
    >
      <StyleNameField
        inputId="gc-pivot-style-name-input"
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
            label={T('pivotTableElement', 'Pivot Table Element:')}
          >
            <StyleElementList
              label={T('pivotTableElement', 'Pivot Table Element:')}
              elements={PIVOT_STYLE_ELEMENTS}
              selected={Number(data.element ?? 0)}
              styles={styles}
              onSelect={(index) => update('element', index)}
            />
            <StyleElementActions
              onFormat={() => designer.editPivotStyleElement(element.key)}
              onClear={() => designer.clearPivotStyleElement(element.key)}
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
                width={token.controlHeight * 4}
                height={token.controlHeight * 3}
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
