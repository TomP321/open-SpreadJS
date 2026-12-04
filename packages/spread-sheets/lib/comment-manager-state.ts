import { SparseGrid } from './structures.ts';
import type { Worksheet } from './worksheet.ts';
import { Comment } from './comment-class.ts';

export interface CommentManagerState {
  sheet?: Worksheet;
  store: SparseGrid<Comment>;
  all(): Comment[];
  get(row: number, col: number): Comment | null;
  set(row: number, col: number, comment: Comment): void;
}
