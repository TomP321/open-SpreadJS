/** Discriminante dei blocchi di contenuto della risposta: text contiene value, mention contiene userId, link contiene text e href. */
export enum ContentType {
  text = 0,
  mention = 1,
  link = 2,
}

/** Flag bitwise per filtrare l'elenco delle conversazioni del pannello per menzioni e stato di risoluzione. */
export enum ThreadedCommentFilterType {
  None = 0,
  MentionsMe = 1,
  ActiveOnly = 2,
  ResolvedOnly = 4,
}

export interface ITextBlock {
  type: ContentType.text;
  value: string;
}
export interface IMentionBlock {
  type: ContentType.mention;
  userId: string;
}
export interface ILinkBlock {
  type: ContentType.link;
  href: string;
  text: string;
}
export type IContentBlock = ITextBlock | IMentionBlock | ILinkBlock;

export interface IReply {
  message: IContentBlock[];
  createdAt: Date;
  authorId: string;
}
