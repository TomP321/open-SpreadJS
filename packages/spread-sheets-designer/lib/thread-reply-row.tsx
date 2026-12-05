import type { FC } from 'react';
import { Avatar, Flex, Typography, theme } from 'antd';
import type { GC } from '@mescius/spread-sheets';
import { globalGC } from './app-helpers.ts';
import { userManager } from './core-internals.ts';
import { useDockPanelText } from './use-dock-panel-text.ts';
import { useDesigner } from './store.ts';
import { formatThreadTimestamp } from './ui-date-format.ts';

interface ThreadReplyRowProps {
  reply: GC.Spread.Sheets.ThreadedComments.IReply;
}

export const ThreadReplyRow: FC<ThreadReplyRowProps> = ({ reply }) => {
  const { token } = theme.useToken();
  const panelText = useDockPanelText();
  const users = userManager(globalGC());
  const name = users?._knownNameSync?.(reply.authorId) ?? reply.authorId ?? '';
  const designer = useDesigner();
  const text = (reply.message ?? [])
    .map((block) => {
      // The declared union omits legacy text-block shapes; use their common optional
      // fields to preserve both legacy and current message text.
      const content = block as {
        type?: number;
        userId?: string;
        value?: string;
        text?: string;
      };
      return content.type === 1
        ? `@${users?._knownNameSync?.(content.userId) ?? content.userId}`
        : (content.value ?? content.text ?? '');
    })
    .join('');
  const hasText = text.trim().length > 0;
  return (
    <Flex
      gap="small"
      align="start"
      className="gc-designer-threaded-comment-reply"
    >
      <Avatar size="small">{(name || '?').slice(0, 1).toUpperCase()}</Avatar>
      <Flex vertical className="gc-designer-threaded-comment-reply-body">
        <Typography.Text strong ellipsis={{ tooltip: name }}>
          {name}
        </Typography.Text>
        {hasText && (
          <Typography.Text type="secondary">
            {formatThreadTimestamp(reply.createdAt, designer.gc ?? globalGC())}
          </Typography.Text>
        )}
        {hasText ? (
          <Typography.Text
            className="gc-designer-threaded-comment-text"
            style={{ marginTop: token.marginXXS }}
          >
            {text}
          </Typography.Text>
        ) : (
          <Typography.Text type="secondary">
            {panelText('mentionOrComment', '@mention or comment')}
          </Typography.Text>
        )}
      </Flex>
    </Flex>
  );
};
