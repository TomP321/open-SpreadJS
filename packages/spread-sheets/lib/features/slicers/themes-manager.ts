/**
 * Workbook-scoped custom slicer/timeline theme managers
 * (`workbook.customSlicerThemes`, `workbook.customTimelineThemes`).
 * Registered lazily from install.ts to dodge the workbook module cycle.
 */
import { SlicerStyle, TimelineStyle } from './styles.ts';
import { CustomThemeManagerBase } from '../workbook-managers.ts';
import type { JsonRecord } from '../../serialization.ts';

/**
 * Extends the shared `CustomThemeManagerBase` (official contract); the slicer
 * flavour keeps its trial-observed case-sensitive store and name hooks of its
 * own, so all members are overridden.
 */
export class CustomSlicerThemeManager extends CustomThemeManagerBase<SlicerStyle | TimelineStyle> {
  protected styles = new Map<string, SlicerStyle | TimelineStyle>();
  constructor(workbook?: unknown) {
    // The public constructor accepts an opaque workbook; the base does not inspect it.
    super(workbook as import('../../workbook.ts').Workbook);
  }
  /** The style flavour this manager creates for a plain name (timeline subclass overrides). */
  protected create(): SlicerStyle { return new SlicerStyle(); }
  add(theme: string | SlicerStyle | TimelineStyle): SlicerStyle | TimelineStyle | undefined {
    const name = typeof theme === 'string' ? theme : String(theme.name?.() ?? '');
    if (!name || this.styles.has(name)) return undefined;
    const style = typeof theme === 'string' ? this.create() : theme;
    style.name(name);
    this.styles.set(name, style);
    return style;
  }
  override all(): (SlicerStyle | TimelineStyle)[] { return [...this.styles.values()]; }
  override get(name: string): SlicerStyle | undefined { return this.styles.get(name); }
  override remove(name: string): void { this.styles.delete(name); }
  override update(oldThemeName: string, newTheme: SlicerStyle | TimelineStyle): void {
    if (!this.styles.has(oldThemeName)) return;
    this.styles.delete(oldThemeName);
    this.add(newTheme);
  }
  toJSON(): JsonRecord[] { return this.all().map(theme => theme.toJSON()); }
}

export class CustomTimelineThemeManager extends CustomSlicerThemeManager {
  constructor(workbook?: unknown) {
    super(workbook);
  }
  protected override create(): SlicerStyle { return new TimelineStyle(); }
  // Own declarations (the contract test enumerates these per class, and the
  // official d.ts repeats them on the subclass): delegate to the base.
  add(theme: string | SlicerStyle | TimelineStyle): SlicerStyle | TimelineStyle | undefined {
    return super.add(theme);
  }
  all(): (SlicerStyle | TimelineStyle)[] { return super.all(); }
  get(name: string): SlicerStyle | undefined { return super.get(name); }
  remove(name: string): void { super.remove(name); }
  update(oldThemeName: string, newTheme: SlicerStyle | TimelineStyle): void {
    super.update(oldThemeName, newTheme);
  }
}
