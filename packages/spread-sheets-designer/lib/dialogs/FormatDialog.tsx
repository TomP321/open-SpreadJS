/* Custom Format Cells body. The shell geometry follows the running v19 trial:
 * 678 x 576.7 dialog, 34 px header, 30 px tab strip and 45.7 px footer. */

import { useState, type FC } from 'react';
import { resolveText } from '../resolve.ts';
import { FormatTabStrip } from './FormatTabStrip.tsx';
import { useDialogSurfaceStyle } from './useDialogSurfaceStyle.ts';
import {
  FormatDialogContext,
  type FormatDialogProps,
} from './format-dialog-context.ts';
import { NumberTab } from './NumberTab.tsx';
import { AlignmentTab } from './AlignmentTab.tsx';
import { FontTab } from './FontTab.tsx';
import { BorderTab } from './BorderTab.tsx';
import { FillTab } from './FillTab.tsx';
import { ProtectionTab } from './ProtectionTab.tsx';
import { CellButtonTab } from './CellButtonTab.tsx';
import { PaddingTab } from './PaddingTab.tsx';
import { DecorationTab } from './DecorationTab.tsx';
import { MaskTab } from './MaskTab.tsx';
export type { FormatDialogProps } from './format-dialog-context.ts';
export { plainNumberText } from './format-labels.ts';
export { PaletteGrid } from './PaletteGrid.tsx';
export type { PaletteGridProps } from './PaletteGrid.tsx';
export { PATTERN_STYLES } from './fill-tab-state.ts';
export { IMAGE_TYPES, BUTTON_COMMANDS } from './cell-button-data.ts';

const TABS = [
  { key: 'number', text: '${res.formatDialog.number}' },
  { key: 'alignment', text: '${res.formatDialog.alignment}' },
  { key: 'font', text: '${res.formatDialog.font}' },
  { key: 'border', text: '${res.formatDialog.border}' },
  { key: 'fill', text: '${res.formatDialog.fill}' },
  { key: 'cellButton', text: '${res.dialogs.cellButton}' },
  { key: 'padding', text: '${res.dialogs.padding}' },
  { key: 'decoration', text: '${res.dialogs.decoration}' },
  { key: 'protection', text: '${res.formatDialog.protection}' },
  { key: 'mask', text: '${res.dialogs.mask}' },
];

export const FormatDialogContent: FC<FormatDialogProps> = ({
  designer,
  data,
  update,
}) => {
  // TASK 65: the trial's table-element format dialog offers only Font/Border/Fill;
  // `formatTabs` in the dialog data restricts the strip the same way.
  const allowed: unknown[] | undefined = Array.isArray(data.formatTabs)
    ? data.formatTabs
    : undefined;
  const tabs = allowed ? TABS.filter((tab) => allowed.includes(tab.key)) : TABS;
  const initial = designer.dialog?.initialTab;
  const initialIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.key === initial),
  );
  const [active, setActive] = useState(initialIndex);
  const tab = tabs[active] ?? tabs[0];
  const surfaceStyle = useDialogSurfaceStyle();
  return (
    <div
      className={`gc-format-dialog-content gc-format-tab-${tab.key} gc-format-flow`}
      style={surfaceStyle}
    >
      <FormatTabStrip
        active={tab.key}
        items={tabs.map((item) => ({
          key: item.key,
          label: resolveText(item.text, designer.resources) || item.text,
        }))}
        onSelect={(key) =>
          setActive(tabs.findIndex((item) => item.key === key))
        }
      />
      <FormatDialogContext.Provider value={{ designer, data, update }}>
        <div
          className={`gc-format-tab-content${tab.key === 'mask' ? ' gc-format-mask-content' : ''}`}
          role="tabpanel"
        >
          {tab.key === 'number' && <NumberTab />}
          {tab.key === 'alignment' && <AlignmentTab />}
          {tab.key === 'font' && <FontTab />}
          {tab.key === 'border' && <BorderTab />}
          {tab.key === 'fill' && <FillTab />}
          {tab.key === 'protection' && <ProtectionTab />}
          {tab.key === 'cellButton' && <CellButtonTab />}
          {tab.key === 'padding' && <PaddingTab />}
          {tab.key === 'decoration' && <DecorationTab />}
          {tab.key === 'mask' && <MaskTab />}
        </div>
      </FormatDialogContext.Provider>
    </div>
  );
};
