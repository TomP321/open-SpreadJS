import { useRef, type RefCallback } from 'react';
import { useDesigner } from '../../store.ts';
import { contextualTrigger } from '../../app-helpers.ts';
import { contextualTabsWithoutActivation } from '../../contextual-ribbon.ts';
import type { IRibbonPanel } from '../../types.ts';

export function useContextualTabActivation(panels: IRibbonPanel[]): RefCallback<HTMLDivElement> {
  const d = useDesigner();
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
    const contextual = panels.filter((p) => p.contextual);
    const visible = new Set(contextual.map((p) => p.id));
    const previous = seenContextual.current;
    seenContextual.current = visible;
    const fresh = contextual.filter((p) => !previous.has(p.id) && !contextualTabsWithoutActivation.has(p.id));
    const activeIsContextualAndVisible = contextual.some((p) => p.id === d.activeTab);
    const activeStillExists = panels.some((p) => p.id === d.activeTab);
    if (fresh.length && !activeIsContextualAndVisible) {
      const triggers = new Set(fresh.map((panel) => contextualTrigger(panel)));
      const picked = triggers.size === 1 ? fresh[0]! : fresh[fresh.length - 1]!;
      d.activeTab = picked.id;
      d.invalidate();
    } else if (!activeStillExists) {
      /* The tab under the user's feet closed (mix-on-shape: clicking a shape while
       * Chart Design is active — the trial lands on the remaining Shape Format tab,
       * not on Home). Prefer a still-visible activatable contextual tab; Home only
       * when none is left. */
      const candidates = contextual.filter((p) => !contextualTabsWithoutActivation.has(p.id));
      const triggers = new Set(candidates.map((panel) => contextualTrigger(panel)));
      const picked = triggers.size === 1 ? candidates[0]! : candidates[candidates.length - 1];
      d.activeTab = picked ? picked.id : 'home';
      d.invalidate();
    }
  };
}
