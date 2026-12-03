export interface NumberNode {
  kind: 'number';
  value: number;
  raw: string;
}

export interface StringNode {
  kind: 'string';
  value: string;
}

export interface BooleanNode {
  kind: 'boolean';
  value: boolean;
}

export interface ErrorNode {
  kind: 'error';
  value: string;
}

export interface MissingNode {
  kind: 'missing';
}

export interface NameNode {
  kind: 'name';
  name: string;
  sheet?: string;
}
