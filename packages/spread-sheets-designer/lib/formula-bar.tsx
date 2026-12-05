import React, { useMemo } from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import { useFormulaBarLayout } from './use-formula-bar-layout.ts';
import { useFormulaBarModel } from './use-formula-bar-model.ts';
import { colorSegments, isFormulaText } from './formula-bar-text.ts';
import { FormulaNameBox } from './formula-name-box.tsx';
import { FormulaBarActions } from './formula-bar-actions.tsx';

/* Formula bar ------------------------------------------------------------ */

export const FormulaBar: React.FC = () => {
  const designer = useDesigner();
  const version = useDesignerVersion();
  const {
    token,
    expanded,
    controlHeight,
    visibleHeight,
    panelStyle,
    editorStyle,
    startBarResize,
  } = useFormulaBarLayout(designer);
  const {
    sheet,
    formula,
    nameValue,
    setNameValue,
    handleNameCommit,
    formulaValue,
    setFormulaValue,
    editing,
    setEditing,
    attachInput,
    layerRef,
    mountBar,
    syncBar,
    mirrorToEditor,
    commitFromBar,
  } = useFormulaBarModel(designer, version);
  // TASK 91: syntax colouring for `=`/`{=` content, rendered behind the (transparent-text) input.
  const colored = isFormulaText(formulaValue);
  const segments = useMemo(
    () => (colored ? colorSegments(formulaValue) : []),
    [colored, formulaValue],
  );
  return (
    <div
      className="gc-designer-panel-container-vertical gc-designer-formula-panel"
      ref={mountBar}
      style={panelStyle}
    >
      <div className="gc-designer-panel" style={{ height: '100%' }}>
        <div className="gc-designer-resize-container">
          <div
            className="gc-designer-formula-bar"
            ref={syncBar}
            style={{
              height: visibleHeight,
              marginTop: token.marginXXS,
              paddingInline: token.paddingXS,
            }}
          >
            <FormulaNameBox
              value={nameValue}
              onChange={setNameValue}
              onCommit={handleNameCommit}
            />
            <span
              className="gc-designer-formula-bar-splitter"
              aria-hidden="true"
              style={{ color: token.colorTextTertiary, height: controlHeight }}
            >
              <i />
              <i />
              <i />
            </span>
            <FormulaBarActions
              editing={editing}
              onCancel={() => {
                if (sheet.isEditing?.()) sheet.endEdit(true);
                setFormulaValue(formula);
                setEditing(false);
              }}
              onCommit={() => {
                if (sheet.isEditing?.()) sheet.endEdit(false);
                else designer.commitFormula(formulaValue);
                setEditing(false);
              }}
            />
            <div
              className="gc-designer-formula-bar-text-box"
              data-expanded={expanded || undefined}
              style={editorStyle}
            >
              <div
                ref={layerRef}
                className="gc-designer-formula-color-layer"
                aria-hidden="true"
                style={{ visibility: colored ? 'visible' : 'hidden' }}
              >
                {segments.map((segment, index) => (
                  <span
                    key={index}
                    style={segment.color ? { color: segment.color } : undefined}
                  >
                    {segment.text}
                  </span>
                ))}
              </div>
              {expanded ? (
                <textarea
                  className={`gc-designer-formula-input${colored ? ' colored' : ''}`}
                  ref={attachInput}
                  value={formulaValue}
                  tabIndex={-1}
                  onFocus={() => setEditing(true)}
                  onChange={(event) => {
                    setFormulaValue(event.target.value);
                    mirrorToEditor(event.target.value, event.currentTarget);
                  }}
                  onScroll={(event) => {
                    if (layerRef.current) {
                      layerRef.current.scrollLeft =
                        event.currentTarget.scrollLeft;
                      layerRef.current.scrollTop =
                        event.currentTarget.scrollTop;
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      commitFromBar(event, 'down');
                      return;
                    }
                    if (event.key === 'Tab') {
                      event.preventDefault();
                      commitFromBar(event, 'right');
                      return;
                    }
                    // TASK 147 (battery formula.afterEsc): Escape reverts the bar to the cell's real
                    // content (the trial re-reads the empty cell → ""), canceling the edit.
                    if (event.key === 'Escape') {
                      if (sheet.isEditing?.()) sheet.endEdit(true);
                      setFormulaValue(formula);
                      setEditing(false);
                    }
                  }}
                  onBlur={() => {
                    if (editing) setEditing(false);
                  }}
                />
              ) : (
                <input
                  className={`gc-designer-formula-input${colored ? ' colored' : ''}`}
                  ref={attachInput}
                  value={formulaValue}
                  /* TASK 130 (official AX): the trial formula text box is an unnamed contenteditable
                     that is NOT part of the Tab order (focus arrives by click/script only). */
                  tabIndex={-1}
                  onFocus={() => setEditing(true)}
                  onChange={(event) => {
                    setFormulaValue(event.target.value);
                    mirrorToEditor(event.target.value, event.currentTarget);
                  }}
                  onScroll={(event) => {
                    if (layerRef.current)
                      layerRef.current.scrollLeft =
                        event.currentTarget.scrollLeft;
                  }}
                  onKeyDown={(event) => {
                    // TASK 147 (official battery q6-official): Enter commits and moves the active
                    // cell DOWN (A21 -> A22, focus back to the grid), Tab commits and moves it
                    // RIGHT (A22 -> B22); Escape cancels the edit and reverts the bar to the cell.
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      commitFromBar(event, 'down');
                      return;
                    }
                    if (event.key === 'Tab') {
                      event.preventDefault();
                      commitFromBar(event, 'right');
                      return;
                    }
                    if (event.key === 'Escape') {
                      if (sheet.isEditing?.()) sheet.endEdit(true);
                      setFormulaValue(formula);
                      setEditing(false);
                    }
                  }}
                  onBlur={() => {
                    if (editing) setEditing(false);
                  }}
                />
              )}
            </div>
          </div>
          <div
            className="gc-designer-resize-container-vertical-handle gc-designer-resize-container-bottom-handle"
            role="separator"
            aria-orientation="horizontal"
            style={{ color: token.colorBorder }}
            onMouseDown={startBarResize}
          />
        </div>
      </div>
    </div>
  );
};
