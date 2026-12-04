import { useDesigner, useDesignerVersion } from './store.ts';
import { cultureDecimalSeparator, statusBarAggregates } from './status-bar-aggregates.ts';
import { DEFAULT_TOGGLES, menuRows, toggleState, type StatusBarToggles } from './status-bar-menu-model.ts';
import { useStatusBarText } from './use-status-bar-text.ts';

export function useStatusBarModel() {
  const designer = useDesigner();
  useDesignerVersion();
  const label = useStatusBarText();
  const sheet = designer.getWorkbook().getActiveSheet();
  let toggles = toggleState.get(designer);
  if (!toggles) { toggles = DEFAULT_TOGGLES(); toggleState.set(designer, toggles); }
  // The internal sheet view is structurally compatible with the aggregates contract.
  const aggregates = statusBarAggregates(sheet as never);
  const editing = (() => { try { return !!sheet.isEditing?.(); } catch { return false; } })();
  const mode = editing ? label('edit', 'Edit') : label('ready', 'Ready');
  const activeToggles = toggles;
  const rows = menuRows(designer, activeToggles, aggregates);
  const handleToggle = (key: keyof StatusBarToggles): void => {
    activeToggles[key] = !activeToggles[key];
    designer.invalidate();
  };

  return {
    toggles: activeToggles, aggregates, mode, rows, handleToggle,
    decimalSeparator: aggregates.count > 1 ? cultureDecimalSeparator(designer) : undefined,
  };
}
