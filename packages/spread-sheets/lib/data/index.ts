import { instanceProperties } from '../not-implemented.ts';
import { Table } from './table.ts';
import { View } from './view.ts';
import type { Options, Relationship } from './types.ts';

export class DataManager {
  tables: Record<string, Table> = {};
  relationships: Relationship[] = [];
  addTable(name: string, options: Options): Table {
    const table = new Table(name, options, this);
    this.tables[name] = table;
    return table;
  }
  removeTable(name: string): void { delete this.tables[name]; }
  addRelationship(
    sourceTable: Table, sourceFieldName: string, sourceRelationshipName: string,
    targetTable: Table, targetFieldName: string, targetRelationshipName: string,
  ): Relationship {
    const relationship = { sourceTable, sourceFieldName, sourceRelationshipName, targetTable, targetFieldName, targetRelationshipName };
    this.relationships.push(relationship);
    return relationship;
  }
  removeRelationship(name: string): void {
    const index = this.relationships.findIndex(relationship => relationship.sourceRelationshipName === name);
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
