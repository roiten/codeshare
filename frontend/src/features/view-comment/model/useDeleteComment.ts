import { useCallback } from "react";
import { commentsApi } from "@/entities/comment";

function useDeleteComment(
  onCommentDeleted: (commentId: number) => void,
) {
  const deleteComment = useCallback(async (commentId: number) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    try {
      await commentsApi.deleteComment(commentId);
      onCommentDeleted(commentId);
    } catch (err) {
      console.error("Failed to delete comment:", err);
      alert("Failed to delete comment. Please try again.");
    }
  }, [onCommentDeleted]);

  return { deleteComment };
}

export { useDeleteComment };
