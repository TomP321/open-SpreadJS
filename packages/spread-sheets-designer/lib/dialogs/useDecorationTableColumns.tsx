import type { TableColumnsType } from 'antd';
import { FormatInput } from './FormatInput.tsx';
import { FormatSelect } from './FormatSelect.tsx';
import { T } from './t.ts';

export interface DecorationIcon {
  src?: string;
  position?: number;
  width?: number;
  height?: number;
}

export interface IndexedDecorationIcon extends DecorationIcon {
  index: number;
}

export const useDecorationTableColumns = (
  icons: DecorationIcon[],
  write: (icons: DecorationIcon[]) => void,
  positions: { text: string; value: string }[],
): TableColumnsType<IndexedDecorationIcon> => {
  const edit = (index: number, patch: Partial<DecorationIcon>) =>
    write(
      icons.map((icon, at) => (at === index ? { ...icon, ...patch } : icon)),
    );
  return [
    {
      title: T('src', 'Src'),
      key: 'src',
      width: 300,
      render: (_, icon) => (
        <FormatInput
          aria-label={T('src', 'Src')}
          value={icon.src}
          onChange={(src) => edit(icon.index, { src })}
        />
      ),
    },
    {
      title: T('position2', 'Position'),
      key: 'position',
      width: 101,
      render: (_, icon) => (
        <FormatSelect
          aria-label={T('position2', 'Position')}
          value={Number(icon.position ?? 1)}
          items={positions}
          onChange={(value) => edit(icon.index, { position: Number(value) })}
        />
      ),
    },
    {
      title: T('width', 'Width'),
      key: 'width',
      width: 101,
      render: (_, icon) => (
        <FormatInput
          type="number"
          aria-label={T('width', 'Width')}
          value={icon.width ?? 16}
          onChange={(value) => edit(icon.index, { width: Number(value) })}
        />
      ),
    },
    {
      title: T('height', 'Height'),
      key: 'height',
      render: (_, icon) => (
        <FormatInput
          type="number"
          aria-label={T('height', 'Height')}
          value={icon.height ?? 16}
          onChange={(value) => edit(icon.index, { height: Number(value) })}
        />
      ),
    },
  ];
};
