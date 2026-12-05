import React, { useState } from 'react';
import { theme } from 'antd';
import type { useDesigner } from './store.ts';
import { extendView } from './core-internals.ts';

export function useFormulaBarLayout(d: ReturnType<typeof useDesigner>) {
  const { token } = theme.useToken();
  // TASK 147 (official battery q7/q8-official): the bar's bottom handle drags the formula area
  // taller (free height, the text box fills it and wraps). The height lives on the Designer so
  // it survives re-renders, like the trial's.
  // The persisted UI-only height is stored on the instance, outside DesignerApi.
  const designer = extendView<{ _formulaBarHeight?: number }, typeof d>(d);
  const [barHeight, setBarHeight] = useState(
    () => designer._formulaBarHeight ?? 22,
  );
  const expanded = barHeight > 24;
  // Preserve the persisted drag height while allowing larger consumer controls and fonts.
  const controlHeight = Math.max(
    22,
    token.controlHeightSM,
    Math.ceil(token.fontSize * token.lineHeight) + 2 * token.lineWidth,
  );
  const visibleHeight = barHeight + controlHeight - 22;
  const panelHeight = visibleHeight + token.marginXXS + 12;
  const panelStyle: React.CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    height: panelHeight,
    flexBasis: panelHeight,
    background: token.colorBgLayout,
    color: token.colorText,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
  };
  const editorStyle: React.CSSProperties = {
    background: token.colorBgContainer,
    border: `${token.lineWidth}px solid ${token.colorBorder}`,
    borderRadius: token.borderRadiusSM,
    paddingInline: token.paddingXS,
    color: token.colorText,
    caretColor: token.colorText,
    lineHeight: expanded
      ? token.lineHeight
      : `${visibleHeight - 2 * token.lineWidth}px`,
  };
  const startBarResize = (event: React.MouseEvent): void => {
    event.preventDefault();
    const startY = event.clientY;
    const startHeight = barHeight;
    const handleMove = (moveEvent: MouseEvent): void => {
      const height = Math.max(
        22,
        Math.min(
          window.innerHeight / 2,
          startHeight + moveEvent.clientY - startY,
        ),
      );
      designer._formulaBarHeight = height;
      setBarHeight(height);
    };
    const handleUp = (): void => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleUp);
    };
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleUp);
  };
  return {
    token,
    expanded,
    controlHeight,
    visibleHeight,
    panelStyle,
    editorStyle,
    startBarResize,
  };
}
