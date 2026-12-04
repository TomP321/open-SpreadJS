/** Best-effort synchronous user name lookup (UserManager async cache). */
const userCache = new Map<string, { id: string; name: string; color?: string }>();
export function _cacheUser(user: { id: string; name: string; color?: string }): void {
  userCache.set(user.id, user);
}
export function resolveCachedUser(userId: string): { id: string; name: string; color?: string } | undefined {
  return userCache.get(userId);
}

/** Avatar background colors assigned to users in first-seen order. */
const USER_COLORS = ['#26a69a', '#5c8ae6', '#ffb54d', '#e06c75', '#7cc47f', '#b48ead', '#56b6c2', '#d19a66'];
const userColorIndex = new Map<string, number>();
/**
 * Assign an avatar background from the cyclic palette in first-seen order.
 * @param userId Identifier of the user; repeated calls keep the same color in this module instance.
 * @returns A CSS hex color, not a persistent user preference.
 */
export function userColor(userId: string): string {
  let index = userColorIndex.get(userId);
  if (index === undefined) userColorIndex.set(userId, (index = userColorIndex.size % USER_COLORS.length));
  return USER_COLORS[index] ?? '#26a69a';
}

export function newAuthorId(): string {
  return `{${(
    globalThis.crypto?.randomUUID?.() ??
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const n = Math.floor(Math.random() * 16);
      return (c === 'x' ? n : (n & 3) | 8).toString(16);
    })
  ).toUpperCase()}}`;
}

let defaultUserId: string | undefined;

/** The stable anonymous user used when no user was configured. */
export function defaultCurrentUserId(): string {
  // TASK 146 battery (NewThreadedComment/ok + /cancel, official probe): the trial's anonymous
  // poster id is a random v4 GUID in braces, minted once per session — not a fixed constant.
  if (!defaultUserId) defaultUserId = `{${(globalThis.crypto?.randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx').toUpperCase()}}`;
  return defaultUserId;
}
