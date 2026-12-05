import type { FC } from 'react';
import type { DesignerApi } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';
import { T } from './t.ts';
import { RangePickerTrigger } from './RangePickerTrigger.tsx';

interface RangePickButtonProps {
  component: { bindingPath?: string; placeholder?: string; ariaLabel?: string };
  designer: DesignerApi;
  update: (path: string | undefined, value: unknown) => void;
}

/** Capture the current workbook selection into a template's bound field. */
export const RangePickButton: FC<RangePickButtonProps> = ({
  component,
  designer,
  update,
}) => {
  const handlePick = (): void => {
    const sheet = designer.getWorkbook().getActiveSheet();
    const range = sheet.getSelections?.()?.find(Boolean);
    if (!range) return;
    const name = (col: number): string => {
      let label = '';
      for (let n = col; n >= 0; n = Math.floor(n / 26) - 1)
        label = String.fromCharCode(65 + (n % 26)) + label;
      return label;
    };
    const endCol = range.col + Math.max(0, range.colCount) - 1;
    const endRow = range.row + Math.max(0, range.rowCount) - 1;
    const reference =
      range.row === endRow && range.col === endCol
        ? `${name(range.col)}${range.row + 1}`
        : `${name(range.col)}${range.row + 1}:${name(endCol)}${endRow + 1}`;
    update(component.bindingPath, reference);
  };

  const label = component.ariaLabel ?? component.placeholder;
  return (
    <RangePickerTrigger
      tabIndex={0}
      title={T('cellRange', 'Cell range')}
      aria-label={
        label
          ? resolveText(String(label), designer.resources) || undefined
          : undefined
      }
      data-dialog-default-enter=""
      onKeyDown={(event) => {
        // The old focusable picker div left Enter to the dialog default and did
        // not activate on Space. Keep that keyboard model with a native button.
        if (event.key === ' ') event.preventDefault();
      }}
      onClick={handlePick}
    />
  );
};
