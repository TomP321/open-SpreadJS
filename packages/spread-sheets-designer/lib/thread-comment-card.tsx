import type { FC } from 'react';
import { Button, Card, Flex, theme } from 'antd';
import { columnName } from './app-helpers.ts';
import type { Worksheet } from './core-internals.ts';
import { useDockPanelText } from './use-dock-panel-text.ts';
import { useDesigner } from './store.ts';
import { ThreadReplyRow } from './thread-reply-row.tsx';

interface ThreadCommentCardProps {
  thread: ReturnType<Worksheet['threadedComments']['all']>[number];
  selected: boolean;
  expanded: boolean;
  onExpand: () => void;
}

export const ThreadCommentCard: FC<ThreadCommentCardProps> = ({
  thread,
  selected,
  expanded,
  onExpand,
}) => {
  const designer = useDesigner();
  const panelText = useDockPanelText();
  const { token } = theme.useToken();
  const replies = thread.all();
  const shown = expanded ? replies : replies.slice(0, 1);
  const address = `${columnName(thread.col())}${thread.row() + 1}`;
  const handleSelect = (): void => {
    const sheet = designer.getWorkbook().getActiveSheet();
    sheet.setActiveCell(thread.row(), thread.col());
    sheet.setSelection(thread.row(), thread.col(), 1, 1);
    designer.invalidate();
  };
  return (
    <div className="gc-threaded-comment-panel-item">
      <div className="gc-ui-threaded-comment-container">
        <Card
          size="small"
          hoverable
          onClick={handleSelect}
          style={{
            borderColor: selected
              ? token.colorPrimary
              : token.colorBorderSecondary,
            background: thread.resolved()
              ? token.colorFillAlter
              : token.colorBgContainer,
          }}
        >
          <Flex align="start" justify="space-between" gap="small">
            {shown[0] && <ThreadReplyRow reply={shown[0]} />}
            <Button
              type="link"
              size="small"
              aria-pressed={selected}
              onClick={(event) => {
                event.stopPropagation();
                handleSelect();
              }}
            >
              {address}
            </Button>
          </Flex>
          {shown.slice(1).map((reply, index) => (
            <ThreadReplyRow key={index} reply={reply} />
          ))}
          {replies.length > 1 && !expanded && (
            <Button
              type="link"
              size="small"
              onClick={(event) => {
                event.stopPropagation();
                onExpand();
              }}
            >
              {panelText('seeMore', 'See more comments')}
            </Button>
          )}
        </Card>
      </div>
    </div>
  );
};
