import { Button } from 'antd';
import type { FC } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { T } from './t.ts';

/** "Format..." of the New Cell Style dialog: it sits in the dialog body (reference), below the name row. */
export const CellStyleFormatButton: FC<{ designer: Designer }> = ({
  designer,
}) => (
  <Button
    size="small"
    className="gc-new-cell-style-format"
    onClick={() => designer.showCellStyleFormat()}
  >
    {T('format', 'Format...')}
  </Button>
);
