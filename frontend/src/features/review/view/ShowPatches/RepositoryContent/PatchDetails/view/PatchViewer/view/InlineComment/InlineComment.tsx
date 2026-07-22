import type { ReviewComment } from "../../patchViewerTypes";
import styles from "../../PatchViewer.module.css";

function InlineComment({ comment }: { comment: ReviewComment }) {
  return (
    <div 
      className={styles.inlineComment}
    >
      <p>{comment.text}</p>
    </div>
  );
}
export {InlineComment}