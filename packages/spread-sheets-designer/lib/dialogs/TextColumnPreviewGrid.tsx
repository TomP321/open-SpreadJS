import type { TextColumnFormat } from '../data-engine.ts';
import { type FC, useState } from 'react';
import { theme } from 'antd';
import { renderFixedColumnPreview } from './renderFixedColumnPreview.tsx';
import { renderTextColumnPreview } from './renderTextColumnPreview.tsx';

interface PreviewGridProps {
  fields: string[][] | null;
  lines?: string[];
  breaks?: number[];
  formats?: TextColumnFormat[];
  selectedColumn?: number;
  onColumnClick?: (index: number) => void;
  onBreakClick?: (
    position: number,
    remove: boolean,
    replace?: number[],
  ) => void;
}

export const PreviewGrid: FC<PreviewGridProps> = ({
  fields,
  lines,
  breaks,
  formats,
  selectedColumn,
  onColumnClick,
  onBreakClick,
}) => {
  const { token } = theme.useToken();
  const [drag, setDrag] = useState<number | null>(null);
  if (lines && breaks) {
    return renderFixedColumnPreview(
      lines,
      breaks,
      drag,
      setDrag,
      onBreakClick,
      token,
    );
  }
  return renderTextColumnPreview(
    fields,
    formats,
    selectedColumn,
    onColumnClick,
    token,
  );
};
