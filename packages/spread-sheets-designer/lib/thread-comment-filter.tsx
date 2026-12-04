import type { FC } from 'react';
import { Badge, Button, Checkbox, Flex, Popover, Typography } from 'antd';
import { useDesigner } from './store.ts';
import { resolveText } from './resolve.ts';

export type ThreadFilter = 'mentions' | 'active' | 'resolved';

interface ThreadCommentFilterProps {
  filters: ReadonlySet<ThreadFilter>;
  onToggle: (filter: ThreadFilter) => void;
  onReset: () => void;
}

function CommentFilterGlyph(): React.ReactElement {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M2.4 3.2h11.2L9.1 8.4v4.1L6.9 13.6V8.4z" />
    </svg>
  );
}

function CommentClearGlyph(): React.ReactElement {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <path d="M2.6 8h10.8" />
      <path d="M10 4.4 13.4 8 10 11.6" />
    </svg>
  );
}

export const ThreadCommentFilter: FC<ThreadCommentFilterProps> = ({ filters, onToggle, onReset }) => {
  const d = useDesigner();
  const label = (key: string, fallback: string): string => resolveText(`\${res.panels.${key}}`, d.resources) || fallback;
  const filterBy = label('filterBy', 'Filter By');
  const content = (
    <Flex vertical gap="small">
      <Button type="text" icon={<CommentClearGlyph />} onClick={onReset}>{label('resetAll', 'Reset All')}</Button>
      <Typography.Text type="secondary">{filterBy}</Typography.Text>
      <Checkbox checked={filters.has('mentions')} onChange={() => onToggle('mentions')}>{label('filterMentions', '@mentions Me')}</Checkbox>
      <Checkbox checked={filters.has('active')} onChange={() => onToggle('active')}>{label('filterActive', 'Active Only')}</Checkbox>
      <Checkbox checked={filters.has('resolved')} onChange={() => onToggle('resolved')}>{label('filterResolved', 'Resolved Only')}</Checkbox>
    </Flex>
  );
  return (
    <Popover trigger="click" placement="bottomRight" content={content}>
      <Button aria-label={filterBy} title={filterBy} icon={<Badge dot={filters.size > 0}><CommentFilterGlyph /></Badge>} />
    </Popover>
  );
};
