import { PivotDataType } from './types.ts';
import {
  PanelSection,
  PanelLayout,
  panelText,
  type PanelField,
} from './panel-model.ts';
import { el } from './panel-dom.ts';
import { ensureStyles } from './panel-css.ts';
import { PivotPanel } from './panel.ts';
import type { PanelState } from './panel-state.ts';

export const panelRender = {
  fields(): PanelField[] {
    if (!this.pivot) return [];
    const out: PanelField[] = [];
    for (const source of this.pivot.getSourceFields()) {
      const info = this.pivot.getField(source.name);
      out.push({
        sourceName: source.name,
        /* TASK 109 (trial field list): the all-fields tree lists the SOURCE column names
         * ("Q1") while the drop areas show the pivot field name ("Sum of Q1"). */
        displayName: info?.fieldName ?? source.name,
        treeName: source.name,
        dataType: info?.dataType ?? PivotDataType.string,
        area: info ? info.pivotArea : -1,
        index: info?.pivotIndex ?? -1,
      });
    }
    return out;
  },

  render(): void {
    if (!this.host || typeof document === 'undefined') return;
    this.host.innerHTML = '';
    if (!this.pivot) return;
    const fields = this.fields();
    const all = el('div', 'gc-panel-all');
    const left = el('div', 'gc-panel-left');
    const base = el('div', 'gc-panel-base');
    const panel = el(
      'div',
      `gc-panel gc-panel-${this.layout === PanelLayout.flow ? 'flow' : 'stack'}`,
    );
    // The trial keeps this wrapper class regardless of the section flags.
    const withoutViews = el('div', 'gc-panel-withoutViewList');

    if (this.visibility & PanelSection.fields) {
      const header = el('div', 'gc-panel-header');
      // The trial renders the title as an <h2> (16px/600, #242424).
      const title = el('h2', '');
      title.textContent = panelText('title');
      header.append(title);
      withoutViews.append(header);
      withoutViews.append(this.fieldsSection(fields));
    }
    if (this.visibility & PanelSection.area)
      withoutViews.append(this.areasSection(fields));
    panel.append(withoutViews);
    if (this.visibility & PanelSection.viewList)
      panel.append(this.viewsSection());
    base.append(panel, el('div', 'gc-panel-addon'));
    left.append(base);
    all.append(left, el('div', 'gc-panel-right'));
    ensureStyles();
    this.host.append(all);
    this.root = all;
    // Access the existing private static registry from the extracted render method.
    const panelClass = PivotPanel as unknown as {
      byHost: Map<HTMLElement, PanelState>;
    };
    panelClass.byHost.set(this.host, this);
  },
} satisfies ThisType<PanelState>;
