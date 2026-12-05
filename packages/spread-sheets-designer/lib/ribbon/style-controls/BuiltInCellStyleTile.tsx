import { Flex, Typography } from 'antd';
import type { CSSProperties, FC } from 'react';
import { useDesigner } from '../../store.ts';
import { localizedText } from '../../resolve.ts';
import type { cellStyleGroups } from '../../commands/actions.ts';
import { CellTypeIcon } from './CellTypeIcon.tsx';
import { CellStylePreview } from './CellStylePreview.tsx';
import { CellStyleTile } from './CellStyleTile.tsx';

interface BuiltInCellStyleTileProps {
  style: (typeof cellStyleGroups)[number]['styles'][number];
}

const stringValue = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

export const BuiltInCellStyleTile: FC<BuiltInCellStyleTileProps> = ({
  style,
}) => {
  const designer = useDesigner();
  const label = (text: string): string =>
    localizedText(designer.resources, text, 'ribbon.cellStyles');
  const value = style.style ?? {};
  const preview: CSSProperties = {
    background: stringValue(value.backColor) ?? '#ffffff',
    color: stringValue(value.foreColor) ?? '#000000',
    fontWeight: stringValue(value.fontWeight) ?? 'normal',
    fontStyle: value.fontStyle === 'italic' ? 'italic' : 'normal',
    textDecoration: stringValue(value.textDecoration) ?? 'none',
    fontSize: value.fontSize ? String(value.fontSize) : undefined,
    fontFamily: value.fontFamily
      ? `${String(value.fontFamily)}, 'Segoe UI', sans-serif`
      : undefined,
    ...style.previewCss,
  };
  const previewText =
    style.kind !== 'cellType' && style.preview ? label(style.preview) : 'Aa';
  return (
    <CellStyleTile
      label={label(style.display ?? style.name)}
      value={style.value ?? style.name}
      cellType={style.kind === 'cellType'}
    >
      {style.kind === 'cellType' ? (
        <Flex align="center" gap="small" style={{ minWidth: 0 }}>
          <CellTypeIcon name={style.name} />
          <Typography.Text ellipsis>{label(style.name)}</Typography.Text>
        </Flex>
      ) : (
        <CellStylePreview
          text={previewText}
          preview={preview}
          plain={style.plain || !!style.previewCss}
        />
      )}
    </CellStyleTile>
  );
};
