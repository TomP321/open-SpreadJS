import { type FC, useState } from 'react';
import { Flex, Input, Typography, theme } from 'antd';
import { useDesigner, useDesignerVersion } from './store.ts';
import { selectionItems } from './selection-pane.tsx';
import { resolveText } from './resolve.ts';

/* Formula Editor Panel -------------------------------------------------------- */

export const FormulaEditorPanel: FC = () => {
  const designer = useDesigner();
  useDesignerVersion();
  const { token } = theme.useToken();
  const sheet = designer.getWorkbook().getActiveSheet();
  const info = designer.getSelectionInfo();
  const objectSelected = selectionItems(sheet).some((item) =>
    item.isSelected(),
  );
  const display = info.formula ? `=${info.formula}` : String(info.value ?? '');
  const key = `${String(sheet.name())}:${info.reference}`;
  const [text, setText] = useState(display);
  const [lastKey, setLastKey] = useState(key);
  if (lastKey !== key) {
    setLastKey(key);
    setText(display);
  }
  const handleCommit = (): void => {
    if (text !== display) designer.commitFormula(text);
  };
  const label =
    resolveText('${res.panels.formulaEditor}', designer.resources) ||
    'Formula Editor';
  return (
    <Flex
      vertical
      className="gc-designer-formula-editor-panel gc-designer-dock-panel"
      style={{
        background: token.colorBgContainer,
        border: `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadius,
        boxShadow: token.boxShadowSecondary,
        height: token.controlHeight * 3,
        bottom: token.controlHeightSM,
        color: token.colorText,
        fontFamily: token.fontFamily,
        fontSize: token.fontSize,
        lineHeight: token.lineHeight,
      }}
    >
      <Flex
        className="gc-designer-formula-editor-panel-header"
        align="center"
        gap="small"
        style={{ paddingInline: token.paddingSM }}
      >
        <Typography.Text strong>{label}</Typography.Text>
        <Typography.Text type="secondary">{info.reference}</Typography.Text>
      </Flex>
      <Input.TextArea
        className="gc-designer-formula-editor-panel-input"
        aria-label={label}
        value={text}
        disabled={objectSelected}
        spellCheck={false}
        onChange={(event) => setText(event.target.value)}
        onBlur={handleCommit}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleCommit();
            event.currentTarget.blur();
          } else if (event.key === 'Escape') {
            setText(display);
            event.currentTarget.blur();
          }
          event.stopPropagation();
        }}
      />
    </Flex>
  );
};
