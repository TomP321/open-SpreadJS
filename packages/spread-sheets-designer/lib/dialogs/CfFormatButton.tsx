import type { DesignerApi as Designer } from '../designer-api.ts';
import type { FC } from 'react';
import { Flex, Button } from 'antd';
import { T } from './t.ts';
import { cellStateSwatchCss } from './CellStatesDialogs.tsx';

/** The Format Cells... launcher of every editor (round-trips through the draft).
 * TASK 152 (`domp-official.json` cfT1): the trial's row is "Preview:" 46x40 + a 202x42 formatted
 * cell preview + the 80x26 "Format..." button — the same content for all rule types. */
interface FormatButtonProps {
  designer: Designer;
  style?: Record<string, unknown>;
}

export const FormatButton: FC<FormatButtonProps> = ({ designer, style }) => {
  return (
    <Flex align="center" wrap gap="small" className="gc-cf-format-row">
      <span className="gc-cf-separator" role="separator" />
      <span className="preview-label">{T('preview', 'Preview:')}</span>
      <span
        className="gc-cell-states-swatch gc-cf-preview-swatch"
        style={style ? cellStateSwatchCss(style) : undefined}
      >
        {T('aaBbCcYyZz', 'AaBbCcYyZz')}
      </span>
      <Button
        size="small"
        className="gc-cf-format"
        onClick={() => designer.editConditionalRuleStyle()}
      >
        {T('format', 'Format...')}
      </Button>
    </Flex>
  );
};
