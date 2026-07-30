import styles from '../ui/AssignedReviews.module.css';
import type { ReviewStatus } from '@/entities/review';

type ReviewStatusProps = {
  status: ReviewStatus;
}

export function ReviewStatus({status}: ReviewStatusProps) {
  return (
    <span className={styles.status}>
      {status}
    </span>
  );
}
