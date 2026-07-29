import type { ReviewComment } from '@/entities/comment';
import styles from './InlineComment.module.css';

type InlineCommentProps = {
  comment: ReviewComment;
  onDelete?: (id: number) => void;
};

function InlineComment({ comment, onDelete }: InlineCommentProps) {
  return (
    <div className={styles.inlineComment}>
      <div className={styles.commentHeader}>
        <span className={styles.commentAuthor}>
          {comment.authorEmail || "Anonymous"}
        </span>
        <span className={styles.commentDate}>
          {comment.createdAt 
            ? new Date(comment.createdAt).toLocaleDateString() 
            : ""}
        </span>
        {onDelete && (
          <button 
            className={styles.deleteButton}
            onClick={() => onDelete(comment.id)}
            aria-label="Delete comment"
          >
            x
          </button>
        )}
      </div>
      <p>{comment.text}</p>
    </div>
  );
}

export { InlineComment };
