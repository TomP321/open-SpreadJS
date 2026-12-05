import { clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { CustomDocumentProperty } from './workbook-manager-types.ts';
import { decodeVt } from './custom-doc-props-value.ts';

interface CustomDocPropsState {
  props: Map<string, CustomDocumentProperty>;
  records: Map<string, JsonRecord>;
  pid: number;
}

export function restoreCustomDocProps(
  this: CustomDocPropsState,
  records: unknown,
): void {
  this.props.clear();
  this.records.clear();
  this.pid = 1;
  // Restore accepts raw OOXML records; retain their existing iteration and failure semantics.
  for (const record of (records as JsonRecord[] | undefined) ?? []) {
    const name = String(record.name ?? '');
    if (!name) continue;
    const child = record.propertyItemChildElement;
    // OOXML property child records contain arbitrary value types.
    const entry = Object.entries<unknown>((child ?? {}) as JsonRecord)[0];
    this.props.set(name, {
      name,
      value: entry ? decodeVt(entry[0], entry[1]) : '',
    });
    this.records.set(name, clone(record));
    const pid = Number(record.pid ?? 0);
    if (pid > this.pid) this.pid = pid;
  }
}
