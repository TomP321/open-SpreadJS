import React, { useCallback, type FC } from 'react';
import { theme } from 'antd';
import { useDesigner, useDesignerVersion } from '../store.ts';
import { internals, type Worksheet } from '../core-internals.ts';

/** Rubber-band overlay mounted while a ribbon command awaits a drag on the sheet. */
export const DrawOverlay: FC = () => {
  const d = useDesigner();
  useDesignerVersion();
  const tool = d.drawTool;
  const { token } = theme.useToken();
  const cancel = useCallback((event: KeyboardEvent): void => {
    if (event.key === 'Escape' && d.drawTool) { d.drawTool = null; d.invalidate(); }
  }, [d]);
  // The overlay only needs to intercept Escape while a draw tool is mounted.
  const mountOverlay = useCallback((element: HTMLDivElement | null): void => {
    if (element) document.addEventListener('keydown', cancel);
    else document.removeEventListener('keydown', cancel);
  }, [cancel]);
  if (!tool) return null;
  const toModel = (clientX: number, clientY: number): { x: number; y: number } => {
    const sheet: Worksheet = d.getWorkbook().getActiveSheet();
    const view = internals(sheet)._view?.();
    const rect = d.sheetHost.getBoundingClientRect();
    const scrollX = view?.scrollX ?? 0, scrollY = view?.scrollY ?? 0, zoom = view?.zoom ?? 1;
    const headerWidth = view?.headerWidth ?? 0, headerHeight = view?.headerHeight ?? 0;
    const viewportX = view?.viewportX ?? 0, viewportY = view?.viewportY ?? 0;
    return { x: (clientX - rect.left - viewportX - headerWidth) / zoom + scrollX, y: (clientY - rect.top - viewportY - headerHeight) / zoom + scrollY };
  };
  const start = (event: React.PointerEvent): void => {
    if (event.button !== 0) { d.drawTool = null; d.invalidate(); return; }
    event.preventDefault();
    const origin = { x: event.clientX, y: event.clientY };
    const preview = document.createElement('div');
    preview.className = 'opensheets-draw-preview';
    preview.style.position = 'fixed';
    preview.style.border = `${token.lineWidth}px dashed ${token.colorPrimary}`;
    preview.style.background = token.colorFillSecondary;
    document.body.append(preview);
    const move = (moveEvent: PointerEvent): void => {
      const left = Math.min(origin.x, moveEvent.clientX);
      const top = Math.min(origin.y, moveEvent.clientY);
      Object.assign(preview.style, { left: `${left}px`, top: `${top}px`, width: `${Math.abs(moveEvent.clientX - origin.x)}px`, height: `${Math.abs(moveEvent.clientY - origin.y)}px` });
    };
    const up = (upEvent: PointerEvent): void => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      preview.remove();
      const a = toModel(origin.x, origin.y);
      const b = toModel(upEvent.clientX, upEvent.clientY);
      const box = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.max(4, Math.abs(b.x - a.x)), height: Math.max(4, Math.abs(b.y - a.y)) };
      if (tool.onDone) { d.drawTool = null; tool.onDone(box); d.invalidate(); }
      else d.finishDrawTool(box);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return <div ref={mountOverlay} className="gc-designer-draw-overlay" data-tool={tool.kind} role="presentation" onPointerDown={start} />;
};
