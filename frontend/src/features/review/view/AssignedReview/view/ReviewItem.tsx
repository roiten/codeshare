import { components } from "../../../../../../api/schema";
import { ReviewStatus } from "./ReviewStatus";
import styles from "../AssignedReviews.module.css";

type Review = components["schemas"]["ReviewResponse"];
type Patch = components["schemas"]["ReviewPatch"];

type ReviewItemProps = {
  review: Review;
  patches?: Patch[];
  setReview: (reviewId: number) => void;
};

export function ReviewItem({ review, patches, setReview }: ReviewItemProps) {
  const isClosed = review.status === "closed";

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "unknown";
    return new Date(dateStr).toISOString().split("T")[0];
  };

  return (
    <div
      className={`${styles.reviewItem} ${isClosed ? styles.reviewItemClosed : ""}`}
      onClick={() => review.id && setReview(review.id)}
    >
      <div className={styles.itemHeader}>
        <button type="button" className={styles.reviewTitle}>
          {review.title || "Untitled review"}
        </button>
        <ReviewStatus status={(review.status as any) || "open"} />
      </div>

      <div className={styles.meta}>
        <span>{formatDate(review.createdAt)}</span>
        <span>author: {review.authorName || review.assigneeId || "unknown"}</span>
      </div>

      {patches && patches.length > 0 && (
        <div className={styles.patches}>
          {patches.map((patch, index) => (
            <span key={patch.reviewPatchId || index} className={styles.patchLine}>
              {patch.patchHash || "empty hash"}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
