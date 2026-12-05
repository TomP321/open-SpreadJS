import { Base } from './cell-type-base.ts';
import type { JsonRecord } from '../serialization.ts';

/** Tipo di cella per le etichette delle colonne, con overflow del testo disabilitato. */
export class ColumnHeader extends Base {
  override typeName = '2';
  allowOverflow = false;
  override toJSON(): JsonRecord {
    return { allowOverflow: this.allowOverflow, typeName: this.typeName };
  }
}
/** Tipo di cella per le etichette delle righe, con overflow del testo disabilitato. */
export class RowHeader extends Base {
  override typeName = '3';
  allowOverflow = false;
  override toJSON(): JsonRecord {
    return { allowOverflow: this.allowOverflow, typeName: this.typeName };
  }
}
/** Tipo di cella all'intersezione delle intestazioni di riga e colonna, con overflow del testo disabilitato. */
export class Corner extends Base {
  override typeName = '4';
  allowOverflow = false;
  override toJSON(): JsonRecord {
    return { allowOverflow: this.allowOverflow, typeName: this.typeName };
  }
}
