import { clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { CustomDocumentProperty } from './workbook-manager-types.ts';
import { decodeVt } from './custom-doc-props-value.ts';

interface CustomDocPropsState {
  props: Map<string, CustomDocumentProperty>;
  records: Map<string, JsonRecord>;
  pid: number;
}

export function restoreCustomDocProps(this: CustomDocPropsState, records: unknown): void {
  this.props.clear();
  this.records.clear();
  this.pid = 1;
  for (const raw of (records as JsonRecord[] | undefined) ?? []) {
    const record = raw as JsonRecord;
    const name = String(record.name ?? '');
    if (!name) continue;
    const child = record.propertyItemChildElement as JsonRecord | undefined;
    const entry = Object.entries(child ?? {})[0];
    this.props.set(name, { name, value: entry ? decodeVt(entry[0], entry[1]) : '' });
    this.records.set(name, clone(record) as JsonRecord);
    const pid = Number(record.pid ?? 0);
    if (pid > this.pid) this.pid = pid;
  }
}
