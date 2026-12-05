/** Panel CSS, injected once per document (our own stylesheet; the panel is
 *  DOM-based like the trial's, so its look lives here, not on the canvas). */
const PANEL_CSS = `/* ---- PivotTable Fields panel (TASK 42 item 5 / TASK 47 item 2; geometry measured black-box from the running trial at a 1280x720 viewport, our own DOM/CSS) ---- */
.gc-panel-all { font: 12px Calibri, 'Segoe UI', Arial, sans-serif; color: #242424; height: 100%; }
.gc-panel-all * { box-sizing: border-box; }
.gc-panel-left { height: 100%; }
.gc-panel-base { height: 100%; display: flex; flex-direction: column; min-height: 0; }
.gc-panel { height: 100%; position: relative; background: #f5f5f5; overflow: hidden; padding: 15px 5px 24px 15px; display: flex; flex-direction: column; }
.gc-panel-withoutViewList { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.gc-panel-header { flex: 0 0 27px; }
.gc-panel-header h2 { margin: 0 0 0 -5px; font: 600 16px/18px Calibri, 'Segoe UI', Arial, sans-serif; color: #242424; }
.gc-panel-fields-section { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.gc-panel-fields-title, .gc-panel-areas-title { flex: 0 0 auto; height: 14px; line-height: 14px; margin: 0; }
.gc-panel-search-box { position: relative; flex: 0 0 24px; margin: 6px 0; }
.gc-panel-all input.gc-panel-search-input { width: 100%; height: 24px; padding: 2px 26px 2px 6px; border: 1px solid #b7b7b7; background: #fff; font: 12px Calibri, Arial, sans-serif; }
.gc-panel-search-icon { position: absolute; right: 6px; top: 5px; width: 14px; height: 14px; pointer-events: none; background: no-repeat center/12px url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><circle cx='6.6' cy='6.6' r='4.4' fill='none' stroke='%23767676' stroke-width='1.6'/><path d='M10.2 10.2l4 4' stroke='%23767676' stroke-width='1.8' fill='none'/></svg>"); }
.gc-panel-search-clear { position: absolute; right: 22px; top: 5px; width: 12px; height: 12px; display: none; cursor: pointer; background: no-repeat center/10px url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'><path d='M1 1l10 10M11 1L1 11' stroke='%23767676' stroke-width='1.6'/></svg>"); }
.gc-panel-all-field { flex: 1 1 auto; min-height: 0; overflow-y: auto; border-top: 1px solid #cbcbcb; border-bottom: 1px solid #cbcbcb; background: #fdfdfd; }
/* Trial item box model (TASK 54 probe .probe/t54/probe-t54-panel.json): a 280x22 list-item line
   with list-style none, a 12x12 inline-block checkbox at margin-left 13, the 221x19 label
   inline-block and the 20x13 dropdown absolute at the right edge; the children are separated by
   whitespace text nodes, which is what makes the trial item innerText start with a space. */
.gc-panel-all-field-rows { list-style: none; margin: 0; padding: 0; }
.gc-panel-all-field-item { position: relative; height: 22px; line-height: 19px; cursor: grab; display: list-item; list-style: none; }
.gc-panel-all-field-item:hover { background: #f2f2f2; }
.gc-panel-checkbox { width: 12px; height: 12px; margin: 3px 4px 0 0; flex: 0 0 auto; }
.gc-panel-all-field-item > .gc-panel-checkbox { display: inline-block; margin: 0 0 0 13px; }
.gc-panel-all-field-unchecked, .gc-panel-all-field-checked { display: inline-block; width: 221px; height: 19px; line-height: 19px; vertical-align: top; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.gc-panel-all-field-checked { font-weight: 700; }
.gc-panel-field-dropdown { position: absolute; right: 0; top: 3px; width: 20px; height: 13px; background: no-repeat center url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'><path d='M3 5.5h8L7 10 3 5.5Z' fill='%23767676'/></svg>"); }
.gc-panel-all-field-no-matches { display: none; padding: 8px 2px; color: #767676; font-style: italic; }
.gc-panel-areas-section { flex: 0 0 auto; margin-top: 16px; }
.gc-panel-field-area { margin-top: 5px; }
.gc-panel-stack .gc-panel-field-area { display: grid; grid-template-columns: 142px 142px; grid-auto-rows: 91px; }
.gc-panel-flow .gc-panel-field-area { display: block; }
.gc-panel-flow .gc-panel-area-section { min-height: 40px; border-bottom: 1px solid #d9d9d9; }
.gc-panel-area-section { position: relative; border-right: 1px solid #ababab; border-bottom: 1px solid #ababab; padding: 0 4px 0 0; }
.gc-panel-stack .gc-panel-area-section-Columns, .gc-panel-stack .gc-panel-area-section-Values { border-right: 0; padding: 0 0 0 4px; }
/* Trial area title (same probe): a 26px block line, the 15x14 icon inline-block at the left and
   the label as a plain inline span, children separated by whitespace text nodes. */
.gc-panel-area-item-title { position: relative; height: 26px; line-height: 26px; }
.gc-panel-area-item-title > .gc-panel-area-item-title-text { line-height: 14px; vertical-align: top; }
.gc-panel-area-icon { display: inline-block; vertical-align: top; flex: 0 0 auto; width: 15px; height: 14px; background-repeat: no-repeat; background-position: center; background-size: 12px; }
.gc-panel-area-icon-Filters { background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path d='M2 3h12L9.3 8.6V13L6.7 11.4V8.6L2 3Z' fill='none' stroke='%23767676' stroke-width='1.5'/></svg>"); }
.gc-panel-area-icon-Columns { background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path d='M3.5 2.5h2v11h-2zM7 2.5h2v11H7zM10.5 2.5h2v11h-2z' fill='none' stroke='%23767676' stroke-width='1.3'/></svg>"); }
.gc-panel-area-icon-Rows { background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path d='M2.5 3.5h11M2.5 7h11M2.5 10.5h11M2.5 14h11' stroke='%23767676' stroke-width='1.4'/></svg>"); }
.gc-panel-area-icon-Values { background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path d='M3 3h10L7 8l6 5H3' fill='none' stroke='%23767676' stroke-width='1.5'/></svg>"); }
.gc-panel-area-item-content { height: 60px; background: #fdfdfd; overflow-x: hidden; overflow-y: auto; outline: none; }
.gc-panel-area-item { position: relative; margin: 1px; height: 23px; line-height: 21px; padding: 0 20px 0 6px; border: 1px solid #c8c8c8; background: #fff; cursor: grab; white-space: nowrap; overflow: hidden; }
.gc-panel-area-item:hover { border-color: #8cb0d8; background: #eef5fc; }
.gc-panel-field-area-list-item-dropdown { position: absolute; right: 3px; top: 5px; width: 14px; height: 14px; background: no-repeat center url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'><path d='M3 5.5h8L7 10 3 5.5Z' fill='%23767676'/></svg>"); }
.gc-panel-defer-layout-update { display: flex; align-items: center; justify-content: space-between; height: 20px; margin-top: 5px; }
.gc-panel-defer-layout-left-div { display: flex; align-items: center; height: 20px; padding-left: 13px; }
.gc-panel-defer-layout-left-div .gc-panel-checkbox { margin: 0; }
.gc-panel-defer-layout-label { height: 20px; line-height: 20px; margin-left: 4px; }
.gc-panel-all button.gc-panel-defer-layout-right-button { width: 60px; height: 19px; border: 1px solid #b7b7b7; background: #f5f5f5; font: 13.3333px Arial, sans-serif; padding: 0; }
.gc-panel-all button.gc-panel-defer-layout-right-button:disabled { color: #adadad; border-color: #d7d7d7; background: #fbfbfb; }
.gc-panel-views { flex: 0 0 21px; display: flex; align-items: center; margin-top: 29px; }
.gc-panel-views-label { flex: 0 0 48px; padding-left: 4px; font-size: 14px; line-height: 16px; }
.gc-panel-views-content { flex: 1 1 0; min-width: 0; display: flex; align-items: center; height: 21px; }
.gc-panel-collapse { position: relative; flex: 0 0 173px; min-width: 0; overflow: hidden; height: 17px; border: 1px solid #b7b7b7; background: #fdfdfd; display: flex; align-items: center; }
.gc-panel-all input.gc-panel-view-input { flex: 1 1 0; min-width: 0; width: 0; height: 15px; border: 0; outline: none; background: transparent; font: 12px Calibri, Arial, sans-serif; padding: 0; }
.gc-panel-view-arrow { order: -1; flex: 0 0 auto; width: 14px; height: 14px; margin-left: 4px; margin-right: 7px; background: no-repeat center url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 14'><path d='M3 5.5h8L7 10 3 5.5Z' fill='%23767676'/></svg>"); }
.gc-panel-all input.gc-panel-button { flex: 0 0 auto; width: 24px; height: 18px; border: 1px solid transparent; background: #fff; font-size: 13px; cursor: pointer; padding: 0; }
.gc-panel-all input.gc-panel-button:hover { border-color: #cfe0f0; background: #eaf3fb; }
.gc-panel-all input.gc-panel-button.gc-panel-apply { margin-left: 11px; }
.gc-panel-all input.gc-panel-button.gc-panel-add { margin-left: 2px; }
.gc-panel-addon, .gc-panel-right { display: none; }`;

export function ensureStyles(): void {
  if (
    typeof document === 'undefined' ||
    document.querySelector('style[data-sheetsmith-pivot-panel]')
  )
    return;
  const tag = document.createElement('style');
  tag.setAttribute('data-sheetsmith-pivot-panel', '');
  tag.textContent = PANEL_CSS;
  document.head.append(tag);
}
