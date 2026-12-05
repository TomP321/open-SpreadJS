import type { TextToColumnsData } from '../data-engine.ts';
import type { BodyProps } from './data-dialog-props.ts';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { PreviewGrid } from './TextColumnPreviewGrid.tsx';
import { T } from './t.ts';

export function renderFixedWidthColumns(
  wizard: TextToColumnsData,
  update: BodyProps['update'],
  texts: string[],
) {
  return (
    <>
      <TemplateGroupBox
        className="gc-t2c-preview-group"
        label={T('dataPreview', 'Data preview')}
      >
        <PreviewGrid
          fields={null}
          lines={texts.slice(0, 10)}
          breaks={wizard.breaks ?? []}
          onBreakClick={(position, remove, replace) => {
            if (replace) {
              update('breaks', replace);
              return;
            }
            const current = [...(wizard.breaks ?? [])];
            if (remove) {
              update(
                'breaks',
                current.filter((value) => value !== position),
              );
              return;
            }
            if (!current.includes(position)) current.push(position);
            update(
              'breaks',
              current.sort((a, b) => a - b),
            );
          }}
        />
      </TemplateGroupBox>
    </>
  );
}
