import type { ReviewComment } from "../../patchViewerTypes";
import styles from "../../PatchViewer.module.css";

export function InlineComment({ comment }: { comment: ReviewComment }) {
  return (
    <article className={styles.inlineComment}>
      <p>{comment.text}</p>
    </article>
  );
}
