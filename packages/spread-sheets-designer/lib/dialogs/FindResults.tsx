import { Flex } from 'antd';
import { type FC } from 'react';
import { FindResultsTable } from './FindResultsTable.tsx';
import type { FindResultRow } from './useFindResultsTableColumns.ts';

interface FindResultsProps {
  data: Record<string, unknown>;
}

export const FindResults: FC<FindResultsProps> = ({ data }) => {
  // The template's result data uses the search controller's row shape.
  const results = Array.isArray(data.results)
    ? (data.results as FindResultRow[])
    : [];
  if (!results.length) return <Flex className="gc-find-results-empty" />;
  return (
    <FindResultsTable
      rows={results}
      includeBook
      className="gc-find-results-list"
    />
  );
};
