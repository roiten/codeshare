import { useEffect, useState } from 'react';
import { commentsApi, mapComment } from '@/entities/comment';
import type { ReviewComment } from '@/entities/comment';

function usePatchComments(
  repositoryId: number | null,
  selectedFile: string,
  patchHash: string | undefined,
  patchIdMap: Map<string, number>,
) {
  const [comments, setComments] = useState<ReviewComment[]>([]);

  useEffect(() => {
    if (!repositoryId || !selectedFile) return;

    let cancelled = false;

    if (!patchHash) {
      setComments([]);
      return;
    }

    const reviewPatchId = patchIdMap.get(patchHash);

    if (!reviewPatchId) {
      setComments([]);
      return;
    }

    commentsApi
      .getCommentsByPatchId(reviewPatchId)
      .then((apiComments) => {
        if (!cancelled) {
          setComments(apiComments.map((comment) => mapComment(comment, selectedFile)));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Failed to load comments:', err);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [repositoryId, selectedFile, patchHash, patchIdMap]);

  const addComment = (comment: ReviewComment) => {
    setComments((current) => [...current, comment]);
  };

  const removeComment = (commentId: number) => {
    setComments((current) => current.filter((comment) => comment.id !== commentId));
  };

  return { comments, addComment, removeComment };
}

export { usePatchComments };
