import type { SummaryField } from './panel-types.ts';
import { type PanelState } from './panel-state.ts';

export function commitSummary(
  this: PanelState,
  field: string,
  index: number,
  kind: 'formula' | 'caption' | 'slice',
  value: string,
): void {
  const committed =
    this.groups().find((group) => group.field === field)?.summaryFields ?? [];
  if (index >= committed.length) {
    // Editing a draft: the first non-empty formula moves it into the model.
    if (kind !== 'formula' || !value) return;
    this.summaryDrafts = this.summaryDrafts.slice(1);
    this.writeSummaries(field, (summaries) => [
      ...summaries,
      { formula: value, caption: value },
    ]);
    return;
  }
  this.writeSummaries(field, (summaries) =>
    summaries.map((entry, summaryIndex) => {
      if (summaryIndex !== index) return entry;
      const next: SummaryField = { ...entry };
      if (kind === 'formula') next.formula = value;
      if (kind === 'caption') next.caption = value || next.formula;
      if (kind === 'slice') next.slice = value || undefined;
      return next;
    }),
  );
}

export function writeSummaries(
  this: PanelState,
  field: string,
  update: (summaries: SummaryField[]) => SummaryField[],
): void {
  const sheet = this.sheet;
  if (!sheet) return;
  sheet.groupBy(
    this.groups().map((entry) =>
      entry.field === field
        ? { ...entry, summaryFields: update(entry.summaryFields ?? []) }
        : entry,
    ),
  );
}
