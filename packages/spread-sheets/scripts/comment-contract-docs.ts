import { originalDeclarationDoc } from './contract-docs.ts';

const sources = {
  'Comments.Comment': 'comment-class.ts',
  'Comments.CommentManager': 'comment-manager.ts',
  'Comments.Padding': 'comment-padding.ts',
  'Comments.CommentState': 'generated/enums.ts',
  'Comments.DisplayMode': 'generated/enums.ts',
  'MentionContextType': 'generated/enums.ts',
  'ThreadedComments.ContentType': 'threaded-comments/types.ts',
  'ThreadedComments.ThreadedComment': 'threaded-comments/thread.ts',
  'ThreadedComments.ThreadedCommentManager': 'threaded-comments/manager.ts',
  'ThreadedComments.ThreadedCommentPanel': 'features/threaded-comment-panel.ts',
};

/** Raccoglie i commenti originali delle dichiarazioni di note classiche e conversazioni. */
export function commentContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [path, file] of Object.entries(sources)) {
    const name = path.slice(path.lastIndexOf('.') + 1);
    docs.set(`GC.Spread.Sheets.${path}`, originalDeclarationDoc(name, file));
  }
  return docs;
}
