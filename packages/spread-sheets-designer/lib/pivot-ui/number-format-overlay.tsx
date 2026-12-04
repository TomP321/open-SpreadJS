import { Modal } from 'antd';
import { type FC, useState } from 'react';
import type { DialogData } from '../designer-api.ts';
import { FormatDialogContent } from '../dialogs/FormatDialog.tsx';
import { localizeFormatInput, numberFormatterFor } from '../dialogs/number-format.ts';
import { T } from '../dialogs/t.ts';
import { resolveText } from '../resolve.ts';
import { useDesigner } from '../store.ts';

function numberFormatFromData(data: DialogData, gc?: unknown): string {
  const category = String(data.category ?? 'General');
  if (category === 'Custom') return localizeFormatInput(String(data.formatCode ?? ''), gc);
  try {
    return numberFormatterFor(category, {
      decimals: Math.round(Number(data.decimals ?? 2)), separator: !!data.separator,
      negative: Number(data.negative ?? 0), symbol: Number(data.symbol ?? 1),
      type: Number(data.type ?? 0), locale: Number(data.locale ?? 0),
    }) ?? 'General';
  } catch { return 'General'; }
}


export interface FormatCellsOverlayProps {
  initial: DialogData;
  onOk: (formatter: string) => void;
  onCancel: () => void;
}

export const FormatCellsOverlay: FC<FormatCellsOverlayProps> = ({ initial, onOk, onCancel }) => {
  const designer = useDesigner();
  const [data, setData] = useState(initial);
  const update = (path: string | undefined, value: unknown): void =>
    setData((prev) => path ? { ...prev, [path]: value } : prev);
  return <Modal open destroyOnHidden mask={{ closable: false }}
    title={T('formatCells', 'Format Cells')} width={720} zIndex={12100}
    cancelText={resolveText('${res.cancel}', designer.resources) || 'Cancel'}
    onCancel={onCancel} onOk={() => onOk(numberFormatFromData(data, designer.gc))}>
    <div className="os-pivot-format-body" data-template="pivotNumberFormatDialog">
      <FormatDialogContent designer={designer} data={data} update={update} />
    </div>
  </Modal>;
};
