import React, { useState } from 'react';
import { useDesigner, useDesignerVersion } from './store.ts';
import type { GC } from '@mescius/spread-sheets';
import { columnName, globalGC } from './app-helpers.ts';
import { userManager } from './core-internals.ts';

import { resolveText } from './resolve.ts';
import { PanelFrame, PanelTitle } from './panel-frame.tsx';

/** TASK 87: panel captions (`panels` subtree of the loaded resources). */
const P = (designer: { resources: Record<string, unknown> }, key: string, en: string): string => resolveText(`\${res.panels.${key}}`, designer.resources) || en;

/* Threaded comments dock panel ------------------------------------------- */

/** TASK 147: our own glyphs for the panel toolbar (the trial draws an icon "New" button and an
 * icon-only funnel; both vectors here are hand-drawn). */
function CommentNewGlyph(): React.ReactElement {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M2.2 3.2h11.6v7.6H7.9L4.8 13.7v-2.9H2.2z" />
      <path d="M8 5.4v3.4M6.3 7.1h3.4" />
    </svg>
  );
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

type ThreadFilter = 'mentions' | 'active' | 'resolved';

export function ThreadedCommentPanel(): React.ReactElement {
  const d = useDesigner();
  useDesignerVersion();
  const [filters, setFilters] = useState<Set<ThreadFilter>>(new Set());
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const sheet = d.getWorkbook().getActiveSheet();
  const close = (): void => { d.executeSpecial('ShowThreadedComments', null); };
  const activeRow = sheet.getActiveRowIndex();
  const activeCol = sheet.getActiveColumnIndex();
  // TASK 147: the official filter is a checkbox group (multi-select, OR-ed); with nothing
  // checked every thread shows.
  const threads = sheet.threadedComments.all().filter((thread) => {
    if (filters.size === 0) return true;
    const me = globalGC()?.Spread?.Common?.UserManager?.current();
    if (filters.has('mentions') && thread.all().some((reply) => (reply.message ?? []).some((block) => block.type === 1 && 'userId' in block && block.userId === me))) return true;
    if (filters.has('active') && !thread.resolved()) return true;
    if (filters.has('resolved') && thread.resolved()) return true;
    return false;
  });
  const toggleFilter = (key: ThreadFilter): void => {
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };
  const filterOption = (key: ThreadFilter, label: string): React.ReactElement => (
    <div key={key} className="gc-threaded-comment-panel-filter-option gc-threaded-comment-panel-status-filter-option" onClick={() => toggleFilter(key)}>
      <span className={`gc-threaded-comment-panel-filter-checkbox${filters.has(key) ? ' gc-threaded-comment-panel-filter-checkbox-checked' : ''}`} />
      <span>{label}</span>
    </div>
  );
  return (
    <PanelFrame pane="gc-designer-threaded-comment-panel" closeLabel={resolveText('${res.close}', d.resources) || 'Close'} onClose={close}>
      <div className="gc-designer-threaded-comment-side-panel gc-designer-component-container gc-designer-component-container-vertical gc-designer-flex-default">
        <PanelTitle>{P(d, 'threadedComments', 'Threaded Comments')}</PanelTitle>
        <div className="gc-designer-threaded-comment-panel">
          <div className="gc-threaded-comment-panel-side-panel">
            <div className="gc-threaded-comment-panel-fixed-header">
              <div className="gc-threaded-comment-panel-title">{P(d, 'threadedComments', 'Threaded Comments')}</div>
              <div className="gc-tab-threaded-comment-buttons">
                <button type="button" className="gc-tab-threaded-comment-panel-show" aria-label={P(d, 'new', 'New')} title={P(d, 'newThread', 'New Threaded Comment')} onClick={() => d.commentUi().openThread()}>
                  <span className="gc-threaded-comment-panel-new-button-icon"><CommentNewGlyph /></span>
                  <span>{P(d, 'new', 'New')}</span>
                </button>
                <div className="gc-tab-threaded-comment-panel-item">{threads.length === 1 ? `1 ${P(d, 'item', 'item')}` : `${threads.length} ${P(d, 'items', 'items')}`}</div>
                <div className="gc-threaded-comment-panel-filter-container">
                  <button type="button" className="gc-tab-threaded-comment-panel-filter" title={P(d, 'filterBy', 'Filter By')} onClick={() => setFilterMenuOpen((value) => !value)}>
                    <span className="gc-threaded-comment-panel-filter-icon"><CommentFilterGlyph /></span>
                    <span className={`gc-threaded-comment-panel-filter-badge${filters.size ? ' gc-threaded-comment-panel-filter-badge-active' : ''}`} />
                  </button>
                  {filterMenuOpen && (
                    <>
                      <div className="gc-threaded-comment-panel-filter-backdrop" onClick={() => setFilterMenuOpen(false)} />
                      <div className="gc-threaded-comment-panel-filter-dropdown">
                        <div className="gc-threaded-comment-panel-filter-section">
                          <div className="gc-threaded-comment-panel-filter-option" onClick={() => setFilters(new Set())}>
                            <span className={`gc-threaded-comment-panel-clear-filter-icon${filters.size ? '' : ' gc-threaded-comment-panel-clear-filter-icon-disabled'}`}><CommentClearGlyph /></span>
                            <span className="gc-threaded-comment-panel-filter-reset-text">{P(d, 'resetAll', 'Reset All')}</span>
                          </div>
                        </div>
                        <div className="gc-threaded-comment-panel-filter-divider" />
                        <div className="gc-threaded-comment-panel-filter-separator">{P(d, 'filterBy', 'Filter By')}</div>
                        <div className="gc-threaded-comment-panel-filter-section">{filterOption('mentions', P(d, 'filterMentions', '@mentions Me'))}</div>
                        <div className="gc-threaded-comment-panel-filter-divider" />
                        <div className="gc-threaded-comment-panel-filter-section">
                          {filterOption('active', P(d, 'filterActive', 'Active Only'))}
                          {filterOption('resolved', P(d, 'filterResolved', 'Resolved Only'))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="gc-threaded-comment-panel-scrollable-container">
              <div className="gc-threaded-comment-panel">
                {threads.map((thread) => {
                  const key = `${thread.row()}:${thread.col()}`;
                  const replies = thread.all();
                  const shown = expanded.has(key) ? replies : replies.slice(0, 1);
                  const address = `${columnName(thread.col())}${thread.row() + 1}`;
                  const selected = thread.row() === activeRow && thread.col() === activeCol;
                  return (
                    <div key={key} className="gc-threaded-comment-panel-item">
                      <div className="gc-ui-threaded-comment-container">
                        <div className={`gc-designer-threaded-comment-card${thread.resolved() ? ' gc-designer-threaded-comment-card-resolved' : ''}${selected ? ' gc-designer-threaded-comment-card-active' : ''}`} onClick={() => { sheet.setActiveCell(thread.row(), thread.col()); sheet.setSelection(thread.row(), thread.col(), 1, 1); d.invalidate(); }}>
                          <div className="gc-designer-threaded-comment-card-head">
                            {shown[0] ? <ThreadReplyRow reply={shown[0]} placeholder={P(d, 'mentionOrComment', '@mention or comment')} /> : <span />}
                            <div className="gc-designer-threaded-comment-card-address">{address}</div>
                          </div>
                          {shown.slice(1).map((reply, index) => <ThreadReplyRow key={index} reply={reply} placeholder={P(d, 'mentionOrComment', '@mention or comment')} />)}
                          {replies.length > 1 && !expanded.has(key) && (
                            <button type="button" className="gc-designer-threaded-comment-more" onClick={(event) => { event.stopPropagation(); setExpanded((value) => new Set(value).add(key)); }}>{P(d, 'seeMore', 'See more comments')}</button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PanelFrame>
  );
}

function ThreadReplyRow({ reply, placeholder }: { reply: GC.Spread.Sheets.ThreadedComments.IReply; placeholder: string }): React.ReactElement {
  const users = userManager(globalGC());
  const name = users?._knownNameSync?.(reply.authorId) ?? reply.authorId ?? '';
  const color = threadUserColor(reply.authorId ?? '');
  const date = reply.createdAt instanceof Date ? reply.createdAt : new Date(reply.createdAt);
  const text = (reply.message ?? []).map((block) => {
    const content = block as { type?: number; userId?: string; value?: string; text?: string };
    return content.type === 1 ? `@${users?._knownNameSync?.(content.userId) ?? content.userId}` : content.value ?? content.text ?? '';
  }).join('');
  return (
    <div className="gc-designer-threaded-comment-reply">
      <div className="gc-designer-threaded-comment-avatar" style={{ background: color }}>{(name || '?').slice(0, 1).toUpperCase()}</div>
      <div className="gc-designer-threaded-comment-reply-body">
        <div className="gc-designer-threaded-comment-reply-header">
          <span className="gc-designer-threaded-comment-name">{name}</span>
          {text.trim().length > 0 && <span className="gc-designer-threaded-comment-time">{`${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`}</span>}
        </div>
        {text.trim().length > 0
          ? <div className="gc-designer-threaded-comment-text">{text}</div>
          : <div className="gc-designer-threaded-comment-composer">{placeholder}</div>}
      </div>
    </div>
  );
}

const threadPalette = ['#26a69a', '#5c8ae6', '#ffb54d', '#e06c75', '#7cc47f', '#b48ead', '#56b6c2', '#d19a66'];
const threadColorIndex = new Map<string, number>();
function threadUserColor(userId: string): string {
  let index = threadColorIndex.get(userId);
  if (index === undefined) threadColorIndex.set(userId, (index = threadColorIndex.size % threadPalette.length));
  return threadPalette[index] ?? '#26a69a';
}
