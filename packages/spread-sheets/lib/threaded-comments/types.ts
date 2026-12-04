/** Type of a threaded-comment content block. */
export enum ContentType {
  text = 0,
  mention = 1,
  link = 2,
}

/**
 * Thread list filter kinds exposed by the trial panel runtime
 * (probe `tc:extras`: `{None:0, MentionsMe:1, ActiveOnly:2, ResolvedOnly:4}`).
 */
export enum ThreadedCommentFilterType {
  None = 0,
  MentionsMe = 1,
  ActiveOnly = 2,
  ResolvedOnly = 4,
}

export interface ITextBlock { type: ContentType.text; value: string; }
export interface IMentionBlock { type: ContentType.mention; userId: string; }
export interface ILinkBlock { type: ContentType.link; href: string; text: string; }
export type IContentBlock = ITextBlock | IMentionBlock | ILinkBlock;

export interface IReply {
  message: IContentBlock[];
  createdAt: Date;
  authorId: string;
}
