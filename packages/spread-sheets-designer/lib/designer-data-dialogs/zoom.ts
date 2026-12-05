import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet } from '../commands/actions.ts';

export function showZoom(d: Designer): void {
  const sheet = activeSheet(d);
  const percent = Math.round((sheet.zoom?.() ?? 1) * 100);
  const presets = ['200', '100', '75', '50', '25'];
  const choice = presets.includes(String(percent)) ? String(percent) : 'custom';
  d.showDialog(
    TemplateNames.ZoomDialogTemplate ?? 'zoomDialogTemplate',
    { choice, custom: percent },
    (data) => {
      if (data.choice === 'fit') {
        d.zoomToSelection();
        d.invalidate();
        return;
      }
      const percentValue =
        data.choice === 'custom'
          ? Number(data.custom ?? 100)
          : Number(data.choice);
      if (!Number.isFinite(percentValue)) return;
      sheet.zoom(Math.min(400, Math.max(10, percentValue)) / 100);
      d.invalidate();
    },
  );
}
