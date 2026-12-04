import type { DesignerApi as Designer } from '../designer-api.ts';
import { emitDesignerEvent } from '../designer-registry.ts';
import { downloadBlob } from './download.ts';

export function saveFile(d: Designer, asNew = false): void {
  const json = JSON.stringify(d.getWorkbook().toJSON(), null, 2);
  const name = `workbook${asNew ? '-copy' : ''}.ssjson`;
  downloadBlob(new Blob([json], { type: 'application/json' }), name);
  d.fileMenuOpen = false;
  d.invalidate();
  emitDesignerEvent('FileLoaded', { designer: d, fileName: name });
}
