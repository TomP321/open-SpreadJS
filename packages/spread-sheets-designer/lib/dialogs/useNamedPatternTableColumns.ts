import type { TableColumnsType } from 'antd';

export interface NamedPattern {
  name: string;
  pattern: string;
}

export const useNamedPatternTableColumns = (
  nameLabel: string,
  patternLabel: string,
): TableColumnsType<NamedPattern> => [
  { title: nameLabel, dataIndex: 'name', key: 'name', ellipsis: true },
  { title: patternLabel, dataIndex: 'pattern', key: 'pattern', ellipsis: true },
];
