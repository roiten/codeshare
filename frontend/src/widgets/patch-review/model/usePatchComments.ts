import { useEffect, useState } from "react";
import { commentsApi } from "@/entities/comment";
import { mapComment } from "@/entities/comment";
import type { ReviewComment } from "@/entities/comment";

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
      console.warn(`No patch hash found for file: ${selectedFile}`);
      setComments([]);
      return;
    }

    const reviewPatchId = patchIdMap.get(patchHash);

    if (!reviewPatchId) {
      console.warn(`No reviewPatchId found for hash: ${patchHash}`);
      setComments([]);
      return;
    }

    console.log(`Loading comments for file ${selectedFile} with reviewPatchId ${reviewPatchId}`);

    commentsApi
      .getCommentsByPatchId(reviewPatchId)
      .then((apiComments) => {
        if (!cancelled) {
          const mapped: ReviewComment[] = apiComments.map((comment) =>
            mapComment(comment, selectedFile),
          );
          setComments(mapped);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Failed to load comments:", err);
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
    setComments((current) => current.filter((c) => c.id !== commentId));
  };

  return { comments, addComment, removeComment };
}

export { usePatchComments };
