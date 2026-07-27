import type { CommentResponse } from '../types';
import type { ReviewComment } from './types';

function mapComment(
  comment: CommentResponse,
  file: string,
): ReviewComment {
  return {
    id: comment.id!,
    file,
    fromIndex: comment.fromLine ?? 0,
    toIndex: comment.toLine ?? 0,
    fromLine: comment.fromLine ?? 0,
    toLine: comment.toLine ?? 0,
    text: comment.text ?? "",
    reviewPatchId: comment.reviewPatchId,
    authorId: comment.authorId,
    authorEmail: comment.authorEmail,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
  };
}

export { mapComment };
