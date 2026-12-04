import React, { useState } from 'react';
import { theme } from 'antd';
import type { useDesigner } from './store.ts';

export function useFormulaBarLayout(d: ReturnType<typeof useDesigner>) {
  const { token } = theme.useToken();
  // TASK 147 (official battery q7/q8-official): the bar's bottom handle drags the formula area
  // taller (free height, the text box fills it and wraps). The height lives on the Designer so
  // it survives re-renders, like the trial's.
  const [barHeight, setBarHeight] = useState(() => (d as { _formulaBarHeight?: number })._formulaBarHeight ?? 22);
  const expanded = barHeight > 24;
  // Preserve the persisted drag height while allowing larger consumer controls and fonts.
  const controlHeight = Math.max(22, token.controlHeightSM, Math.ceil(token.fontSize * token.lineHeight) + 2 * token.lineWidth);
  const visibleHeight = barHeight + controlHeight - 22;
  const panelHeight = visibleHeight + token.marginXXS + 10;
  const panelStyle: React.CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    height: panelHeight, flexBasis: panelHeight, background: token.colorBgContainer,
    color: token.colorText, fontFamily: token.fontFamily, fontSize: token.fontSize, lineHeight: token.lineHeight,
  };
  const editorStyle: React.CSSProperties = {
    background: token.colorBgContainer, border: `${token.lineWidth}px solid ${token.colorBorder}`,
    borderRadius: token.borderRadiusSM, paddingInline: token.paddingXS, color: token.colorText,
    caretColor: token.colorText, lineHeight: expanded ? token.lineHeight : `${visibleHeight - 2 * token.lineWidth}px`,
  };
  const startBarResize = (event: React.MouseEvent): void => {
    event.preventDefault();
    const startY = event.clientY;
    const startH = barHeight;
    const move = (moveEvent: MouseEvent): void => {
      const h = Math.max(22, Math.min(window.innerHeight / 2, startH + moveEvent.clientY - startY));
      (d as { _formulaBarHeight?: number })._formulaBarHeight = h;
      setBarHeight(h);
    };
    const up = (): void => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  };
  return { token, expanded, controlHeight, visibleHeight, panelStyle, editorStyle, startBarResize };
}
