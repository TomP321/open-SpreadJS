import { useState, type FC } from 'react';
import { Button, Typography, theme } from 'antd';
import {
  ThreadCommentFilter,
  type ThreadFilter,
} from './thread-comment-filter.tsx';
import { useDesigner, useDesignerVersion } from './store.ts';
import { globalGC } from './app-helpers.ts';
import { ThreadCommentCard } from './thread-comment-card.tsx';

import { resolveText } from './resolve.ts';
import { useDockPanelText } from './use-dock-panel-text.ts';
import { PanelFrame, PanelTitle } from './panel-frame.tsx';

/* Threaded comments dock panel ------------------------------------------- */

/** TASK 147: our own glyphs for the panel toolbar (the trial draws an icon "New" button and an
 * icon-only funnel; both vectors here are hand-drawn). */
const CommentNewGlyph: FC = () => {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden="true"
    >
      <path d="M2.2 3.2h11.6v7.6H7.9L4.8 13.7v-2.9H2.2z" />
      <path d="M8 5.4v3.4M6.3 7.1h3.4" />
    </svg>
  );
};

export const ThreadedCommentPanel: FC = () => {
  const designer = useDesigner();
  const panelText = useDockPanelText();
  useDesignerVersion();
  const { token } = theme.useToken();
  const [filters, setFilters] = useState<Set<ThreadFilter>>(new Set());
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const sheet = designer.getWorkbook().getActiveSheet();
  const handleClose = (): void => {
    designer.executeSpecial('ShowThreadedComments', null);
  };
  const activeRow = sheet.getActiveRowIndex();
  const activeCol = sheet.getActiveColumnIndex();
  // TASK 147: the official filter is a checkbox group (multi-select, OR-ed); with nothing
  // checked every thread shows.
  const threads = sheet.threadedComments.all().filter((thread) => {
    if (filters.size === 0) return true;
    const me = globalGC()?.Spread?.Common?.UserManager?.current();
    if (
      filters.has('mentions') &&
      thread
        .all()
        .some((reply) =>
          (reply.message ?? []).some(
            (block) =>
              block.type === 1 && 'userId' in block && block.userId === me,
          ),
        )
    )
      return true;
    if (filters.has('active') && !thread.resolved()) return true;
    if (filters.has('resolved') && thread.resolved()) return true;
    return false;
  });
  const handleToggleFilter = (key: ThreadFilter): void => {
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };
  return (
    <PanelFrame
      pane="gc-designer-threaded-comment-panel"
      closeLabel={resolveText('${res.close}', designer.resources) || 'Close'}
      onClose={handleClose}
    >
      <div
        className="gc-designer-threaded-comment-side-panel gc-designer-component-container gc-designer-component-container-vertical gc-designer-flex-default"
        style={{ padding: token.paddingSM }}
      >
        <PanelTitle>
          {panelText('threadedComments', 'Threaded Comments')}
        </PanelTitle>
        <div className="gc-designer-threaded-comment-panel">
          <div className="gc-threaded-comment-panel-side-panel">
            <div className="gc-threaded-comment-panel-fixed-header">
              <div className="gc-threaded-comment-panel-title">
                {panelText('threadedComments', 'Threaded Comments')}
              </div>
              <div
                className="gc-tab-threaded-comment-buttons"
                style={{
                  gap: token.marginXS,
                  minHeight: token.controlHeight,
                  marginBottom: token.marginXS,
                }}
              >
                <Button
                  size="small"
                  aria-label={panelText('new', 'New')}
                  title={panelText('newThread', 'New Threaded Comment')}
                  icon={<CommentNewGlyph />}
                  onClick={() => designer.commentUi().openThread()}
                >
                  {panelText('new', 'New')}
                </Button>
                <Typography.Text
                  type="secondary"
                  className="gc-tab-threaded-comment-panel-item"
                  ellipsis
                >
                  {threads.length === 1
                    ? `1 ${panelText('item', 'item')}`
                    : `${threads.length} ${panelText('items', 'items')}`}
                </Typography.Text>
                <ThreadCommentFilter
                  filters={filters}
                  onToggle={handleToggleFilter}
                  onReset={() => setFilters(new Set())}
                />
              </div>
            </div>
            <div className="gc-threaded-comment-panel-scrollable-container">
              <div
                className="gc-threaded-comment-panel"
                style={{ gap: token.marginXS, paddingBottom: token.paddingXS }}
              >
                {threads.map((thread) => (
                  <ThreadCommentCard
                    key={`${thread.row()}:${thread.col()}`}
                    thread={thread}
                    selected={
                      thread.row() === activeRow && thread.col() === activeCol
                    }
                    expanded={expanded.has(`${thread.row()}:${thread.col()}`)}
                    onExpand={() =>
                      setExpanded((value) =>
                        new Set(value).add(`${thread.row()}:${thread.col()}`),
                      )
                    }
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PanelFrame>
  );
};
