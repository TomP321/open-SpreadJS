import type {
  IDateGroupsInfo,
  INumberGroupInfo,
  ITextGroupInfo,
} from './types.ts';
import { dateGroupName } from './grouping.ts';
import { asRecord } from '../object-access.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotGroupApiMethods = {
  // ------------------------------------------------------------- (42) group

  /**
   * Groups a field: `dateGroups` creates one `<Unit> (Origin)` field per
   * unit (newest first, like the trial), `numberGroup` buckets the origin
   * field in place and `textGroup` creates the named group field.
   */
  group(groupInfo: ITextGroupInfo | INumberGroupInfo | IDateGroupsInfo): void {
    const info: Partial<IDateGroupsInfo & INumberGroupInfo & ITextGroupInfo> =
      groupInfo;
    if (!info || !info.originFieldName) return;
    const origin = String(info.originFieldName);
    if (!this.cache.fieldIndex.has(origin)) return;
    switch (true) {
      case Array.isArray(info.dateGroups): {
        for (const spec of info.dateGroups) {
          const name = dateGroupName(Number(spec.by), origin);
          this.groups = this.groups.filter(
            (g) =>
              !(g.kind === 'date' && g.origin === origin && g.name === name),
          );
          this.groups.unshift({
            name,
            kind: 'date',
            origin,
            spec: asRecord({ ...spec }),
          });
        }
        break;
      }
      case !!info.numberGroup: {
        this.groups = this.groups.filter(
          (g) => !(g.kind === 'number' && g.origin === origin),
        );
        this.groups.push({
          name: origin,
          kind: 'number',
          origin,
          spec: asRecord({ ...info.numberGroup }),
        });
        break;
      }
      case !!info.textGroup: {
        const name = String(info.textGroup.fieldName);
        this.groups = this.groups.filter((g) => g.name !== name);
        this.groups.push({
          name,
          kind: 'text',
          origin,
          spec: asRecord({ ...info.textGroup }),
        });
        break;
      }
      default:
        return;
    }
    this._buildCache();
    this._apply();
  },
  /**
   * Removes the groups of an origin field (accepts the group name too).
   * TASK 93 trial parity: ungrouping any date unit ungroups the whole date
   * grouping of the origin (`ungroup('Months (Date)')` removes Years/Quarters/Months).
   */
  ungroup(fieldName: string): void {
    const name = String(fieldName);
    let match = (group: {
      name: string;
      origin: string;
      kind: string;
    }): boolean => group.origin === name || group.name === name;
    const direct = this.groups.filter(match);
    if (direct.some((group) => group.kind === 'date')) {
      const origins = new Set(
        direct
          .filter((group) => group.kind === 'date')
          .map((group) => group.origin),
      );
      match = (group) =>
        group.kind === 'date'
          ? origins.has(group.origin)
          : group.origin === name || group.name === name;
    }
    const removed = this.groups.filter(match);
    if (!removed.length) return;
    this.groups = this.groups.filter((group) => !match(group));
    for (const group of removed) {
      const model = this.models.find((m) => m.sourceName === group.name);
      if (model) {
        model.area = -1;
        model.index = -1;
      }
    }
    this._buildCache();
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotGroupApiApi {
  /**
   * Groups a field: `dateGroups` creates one `<Unit> (Origin)` field per
   * unit (newest first, like the trial), `numberGroup` buckets the origin
   * field in place and `textGroup` creates the named group field.
   */
  group(groupInfo: ITextGroupInfo | INumberGroupInfo | IDateGroupsInfo): void;
  /**
   * Removes the groups of an origin field (accepts the group name too).
   * TASK 93 trial parity: ungrouping any date unit ungroups the whole date
   * grouping of the origin (`ungroup('Months (Date)')` removes Years/Quarters/Months).
   */
  ungroup(fieldName: string): void;
}
