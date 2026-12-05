import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { commentContractDocs } from '../scripts/comment-contract-docs.ts';

it('publishes original documentation for note and thread declarations without changing syntax', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets {',
    '  namespace Comments { class Comment {} class CommentManager {} class Padding {}',
    '    enum CommentState { active = 1, edit = 2, normal = 3 }',
    '    enum DisplayMode { alwaysShown = 1, hoverShown = 2 } }',
    '  enum MentionContextType { threadedComment = "threadedComment" }',
    '  namespace ThreadedComments { enum ContentType { text = 0, mention = 1, link = 2 }',
    '    class ThreadedComment {} class ThreadedCommentManager {} class ThreadedCommentPanel {} }',
    '}',
    'declare namespace Other { class Comment {} }',
  ].join('\n');
  const docs = commentContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(10);
  expect(documented.match(/\/\*\*/g)).toHaveLength(10);
  expect(documented).toContain('Raccolta sparsa di note classiche');
  expect(documented).toContain(
    'la paginazione incrementale non è implementata',
  );
  expect(documented).toContain('declare namespace Other { class Comment {} }');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
