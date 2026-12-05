import { resolveSource } from './source.ts';
import { PivotDataType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotCacheBuildMethods = {
  // ---------------------------------------------------------------- fields

  _buildCache(): void {
    try {
      // PivotSheet is the structural view of the worksheet instance expected by resolveSource.
      this.resolved = resolveSource(
        this.sheet as Parameters<typeof resolveSource>[0],
        this.sourceInput,
      );
    } catch {
      // PivotSheet is the structural view of the worksheet instance expected by resolveSource.
      this.resolved = { ref: '', fields: [], rows: [], autoRefresh: false };
    }
    this._autoRefresh = this.resolved.autoRefresh;
    this.cache.build(this.resolved.fields, this.resolved.rows);
    this.derived.clear();
    this._applyGroupsToCache();
    // calculated value fields live in the cache as formula-only placeholders
    for (const name of this.calcFields.keys())
      this.cache.addDerivedField(
        name,
        this.cache.rows.map(() => null),
        PivotDataType.number,
      );
    // calculated items extend the axis field's item list (trial appends them)
    for (const model of this.models)
      if (model.calcItems?.size) this._materialiseCalcItems(model);
    const names = new Set(this.cache.fields.map((field) => field.name));
    const seen = new Set(this.models.map((model) => model.sourceName));
    for (const name of names) {
      if (seen.has(name)) continue;
      const cacheField = this.cache.fields[this.cache.fieldIndex.get(name)!];
      this.models.push({
        sourceName: name,
        displayName: name,
        area: -1,
        index: -1,
        dataType: cacheField?.dataType ?? PivotDataType.string,
        isShowSubtotalTop: false,
      });
    }
    for (const model of this.models) {
      const group = this.derived.get(model.sourceName);
      if (group) {
        model.isGroup = true;
        model.groupOrigin = group.origin;
        if (group.kind === 'date') {
          model.dataType = PivotDataType.date;
          if (group.start) model.groupStart = group.start;
          if (group.end) model.groupEnd = group.end;
        } else if (group.kind === 'number') {
          // Number grouping stores numeric bounds in its open JSON record.
          model.groupStart = group.fieldGroup.startNum as number;
          model.groupEnd = group.fieldGroup.endNum as number;
        }
      } else if (this.calcFields.has(model.sourceName)) {
        model.calcFormula = this.calcFields.get(model.sourceName);
        model.dataType = PivotDataType.number;
      }
      // number grouping keeps the raw field name but groups its items
      if (this.derived.has(model.sourceName)) model.isGroup = true;
    }
    this.models = this.models.filter(
      (model) =>
        names.has(model.sourceName) ||
        this.calcFields.has(model.sourceName) ||
        model.area !== -1,
    );
  },
} satisfies ThisType<PivotTableState>;
