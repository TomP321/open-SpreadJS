import { useRef, type RefCallback } from 'react';
import { useDesigner } from '../../store.ts';
import { contextualTrigger } from '../../app-helpers.ts';
import { contextualTabsWithoutActivation } from '../../contextual-ribbon.ts';
import type { IRibbonPanel } from '../../types.ts';

export function useContextualTabActivation(
  panels: IRibbonPanel[],
): RefCallback<HTMLDivElement> {
  const designer = useDesigner();
  // Contextual tabs (Shape Format / Table Design / Chart Design / Sparkline /
  // PivotTable Analyze): the trial activates a tab that just appeared and keeps
  // the current one while it stays visible; when the active tab vanishes it
  // falls back to Home. Tabs sharing one trigger (PivotTable Analyze + Design)
  // activate their FIRST member; tabs of different objects activate the last one
  // (measured: selecting a chart shows Shape Format + Chart Design and the trial
  // lands on Chart Design). The Sparkline tabs are the exception: the trial shows
  // them without leaving Home (`contextualTabsWithoutActivation`).
  const seenContextual = useRef<Set<string>>(new Set());
  // A new ref per commit observes the latest panels without mutating the Designer during render.
  return (element) => {
    if (!element) return;
    const contextual = panels.filter((panel) => panel.contextual);
    const visible = new Set(contextual.map((panel) => panel.id));
    const previous = seenContextual.current;
    seenContextual.current = visible;
    const fresh = contextual.filter(
      (panel) =>
        !previous.has(panel.id) &&
        !contextualTabsWithoutActivation.has(panel.id),
    );
    const activeIsContextualAndVisible = contextual.some(
      (panel) => panel.id === designer.activeTab,
    );
    const activeStillExists = panels.some(
      (panel) => panel.id === designer.activeTab,
    );
    if (fresh.length && !activeIsContextualAndVisible) {
      const triggers = new Set(fresh.map((panel) => contextualTrigger(panel)));
      const picked = triggers.size === 1 ? fresh[0]! : fresh[fresh.length - 1]!;
      designer.activeTab = picked.id;
      designer.invalidate();
    } else if (!activeStillExists) {
      /* The tab under the user's feet closed (mix-on-shape: clicking a shape while
       * Chart Design is active — the trial lands on the remaining Shape Format tab,
       * not on Home). Prefer a still-visible activatable contextual tab; Home only
       * when none is left. */
      const candidates = contextual.filter(
        (panel) => !contextualTabsWithoutActivation.has(panel.id),
      );
      const triggers = new Set(
        candidates.map((panel) => contextualTrigger(panel)),
      );
      const picked =
        triggers.size === 1
          ? candidates[0]!
          : candidates[candidates.length - 1];
      designer.activeTab = picked ? picked.id : 'home';
      designer.invalidate();
    }
  };
}
