export type CalcValue = number | string | boolean | null | undefined;

export interface CalcContext {
  /** Resolve a bare field reference (data field / source field name). */
  field(name: string): CalcValue;
  /** Resolve `Field[Item]`. */
  item(fieldName: string, item: string): CalcValue;
  /** Called when evaluation produced a division-by-zero or invalid value. */
  error?(message?: string): CalcValue;
}

export type Node =
  | { kind: 'num'; value: number }
  | { kind: 'str'; value: string }
  | { kind: 'bool'; value: boolean }
  | { kind: 'name'; value: string }
  | { kind: 'item'; field: string; item: string }
  | { kind: 'unary'; op: string; operand: Node }
  | { kind: 'binary'; op: string; left: Node; right: Node }
  | { kind: 'call'; name: string; args: Node[] };
