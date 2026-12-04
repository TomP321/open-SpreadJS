
export type JsonRecord = Record<string, unknown>;
export function object(value: unknown): JsonRecord {
  // JSON members are accessed by string keys after the runtime object check.
  return value && typeof value === 'object' ? (value as JsonRecord) : {};
}
export function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
