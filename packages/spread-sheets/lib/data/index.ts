import { instanceProperties } from '../not-implemented.ts';
import { Table } from './table.ts';
import { View } from './view.ts';
import type { Options, Relationship } from './types.ts';

/**
 * Registro delle tabelle dati per nome e delle relazioni tra campi usate dalle loro viste.
 * Usa il data manager del workbook per condividere i dati con un TableSheet.
 * @example
 * const table = workbook.dataManager().addTable('sales', { data: [{ amount: 10 }] });
 * const view = table.addView('detail');
 * await view.fetch();
 */
export class DataManager {
  tables: Record<string, Table> = {};
  relationships: Relationship[] = [];
  /** Registra una tabella senza caricarne i record; sostituisce un nome già presente. */
  addTable(name: string, options: Options): Table {
    const table = new Table(name, options, this);
    this.tables[name] = table;
    return table;
  }
  /** Rimuove la voce dal registro per nome senza rimuoverne le relazioni. */
  removeTable(name: string): void {
    delete this.tables[name];
  }
  /** Associa due tabelle per uguaglianza dei campi, con alias distinti per la ricerca diretta e inversa. */
  addRelationship(
    sourceTable: Table,
    sourceFieldName: string,
    sourceRelationshipName: string,
    targetTable: Table,
    targetFieldName: string,
    targetRelationshipName: string,
  ): Relationship {
    const relationship = {
      sourceTable,
      sourceFieldName,
      sourceRelationshipName,
      targetTable,
      targetFieldName,
      targetRelationshipName,
    };
    this.relationships.push(relationship);
    return relationship;
  }
  /** Rimuove la prima relazione il cui alias dal lato sorgente corrisponde a name. */
  removeRelationship(name: string): void {
    const index = this.relationships.findIndex(
      (relationship) => relationship.sourceRelationshipName === name,
    );
    if (index !== -1) this.relationships.splice(index, 1);
  }
}

export { Table } from './table.ts';
export { View } from './view.ts';

// The declared data properties of the GC.Data records: the trial stores them on
// every instance (probe t105 `dmNew`/`tblAfterFetch`/`viewNew`), the model code
// above assigns the real values there; the lazy prototype accessors give each
// member its own descriptor (TASK 105).
instanceProperties(DataManager, 'relationships', 'tables');
instanceProperties(Table, 'columns', 'name', 'options', 'views');
instanceProperties(View, 'autoFilter', 'autoSort');
