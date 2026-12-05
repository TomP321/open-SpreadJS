import type { Workbook } from './workbook.ts';
import { GC as Enums } from './generated/enums.ts';
import type { ChangeSetOp, CollaborationType } from './collaboration-types.ts';
import { cloneValue } from './collaboration-value.ts';

/** `OpType.setValueForRemoteOp` (core d.ts enum, value 75). */
export const SET_VALUE_OP: number =
  Enums.Spread.Sheets.Collaboration.OpType.setValueForRemoteOp;

interface CollaborationState {
  workbook: Workbook;
  types: CollaborationType[];
  batch: ChangeSetOp[] | undefined;
}

declare module './collaboration-model.ts' {
  interface Collaboration {
    /**
     * Registra le scritture di valori e formule nelle celle dei fogli correnti fino a endBatchOp.
     * Chiamate ripetute riutilizzano lo stesso batch; le modifiche strutturali non vengono registrate.
     */
    startBatchOp(): void;
    /** Restituisce una copia indipendente del JSON del workbook, non uno stato di sincronizzazione con il server. */
    toSnapshot(): object;
    /** @internal Registered collaboration types (introspection for tests). */
    _collaborationTypes(): CollaborationType[];
    /** @internal Called by the Worksheet value wrappers while a batch is open. */
    _recordValue(
      sheetName: string,
      row: number,
      col: number,
      value: unknown,
    ): void;
  }
}

const collaborationMethods = {
  /**
   * Registra le scritture di valori e formule nelle celle dei fogli correnti fino a endBatchOp.
   * Chiamate ripetute riutilizzano lo stesso batch; le modifiche strutturali non vengono registrate.
   */
  startBatchOp(): void {
    this.batch ??= [];
    for (const sheet of this.workbook.sheets) sheet._collabRecord = true;
  },

  /** Restituisce una copia indipendente del JSON del workbook, non uno stato di sincronizzazione con il server. */
  toSnapshot(): object {
    return structuredClone(this.workbook.toJSON());
  },

  /** @internal Registered collaboration types (introspection for tests). */
  _collaborationTypes(): CollaborationType[] {
    return this.types.slice();
  },

  /** @internal Called by the Worksheet value wrappers while a batch is open. */
  _recordValue(
    sheetName: string,
    row: number,
    col: number,
    value: unknown,
  ): void {
    if (!this.batch) return;
    this.batch.push({
      type: SET_VALUE_OP,
      sheetName,
      row,
      col,
      value: cloneValue(value),
    });
  },
} satisfies ThisType<CollaborationState>;

/** Install the batch and snapshot methods with the original class descriptors. */
export function installCollaborationMethods(prototype: object): void {
  const descriptors = Object.getOwnPropertyDescriptors(collaborationMethods);
  for (const descriptor of Object.values(descriptors))
    descriptor.enumerable = false;
  Object.defineProperties(prototype, descriptors);
}
