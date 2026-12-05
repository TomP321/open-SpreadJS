import type { IContentBlock } from './threaded-comments.ts';
import { ContentType } from './threaded-comments.ts';
import { UserManager } from './user-manager.ts';

/** Parse typed editor text into content blocks, turning @name into mentions. */
export function typedTextToBlocks(text: string): IContentBlock[] {
  const blocks: IContentBlock[] = [];
  let rest = text;
  while (rest) {
    const at = rest.indexOf('@');
    if (at < 0) {
      blocks.push({ type: ContentType.text, value: rest });
      break;
    }
    if (at > 0)
      blocks.push({ type: ContentType.text, value: rest.slice(0, at) });
    rest = rest.slice(at + 1);
    const match = /^(.+?)(?=$|[\s,;:!?])/.exec(rest);
    const name = match ? match[1] : rest;
    rest = rest.slice(name.length);
    const user = knownUsers().find(
      (u) => u.name.toLowerCase() === name.toLowerCase(),
    );
    if (user) blocks.push({ type: ContentType.mention, userId: user.id });
    else blocks.push({ type: ContentType.text, value: `@${name}` });
  }
  return blocks;
}

function knownUsers(): { id: string; name: string }[] {
  return UserManager._knownUsers();
}

/**
 * Reply timestamp as shown by the official card: absolute `M/D/YYYY HH:mm:ss`
 * for recent replies, relative "N hour(s)/day(s) ago" once older.
 */
export function formatTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  if (diff >= 3_600_000 && diff < 86_400_000) {
    const h = Math.floor(diff / 3_600_000);
    return `${h} hour${h > 1 ? 's' : ''} ago`;
  }
  if (diff >= 86_400_000) {
    const d = Math.floor(diff / 86_400_000);
    return `${d} day${d > 1 ? 's' : ''} ago`;
  }
  const p = (n: number): string => String(n).padStart(2, '0');
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()} ${p(date.getHours())}:${p(date.getMinutes())}:${p(date.getSeconds())}`;
}

/** A1-style label for the card header (e.g. row 3, col 2 -> "C4"). */
export function cellRef(row: number, col: number): string {
  let n = col + 1;
  let letters = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    letters = String.fromCharCode(65 + m) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return `${letters}${row + 1}`;
}
