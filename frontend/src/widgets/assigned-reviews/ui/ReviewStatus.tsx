import styles from '../ui/AssignedReviews.module.css';

type StatusType = 'open' | 'answered' | 'closed';

interface ReviewStatusProps {
  status: StatusType;
}

export function ReviewStatus({ status }: ReviewStatusProps) {
  return (
    <span className={styles.status}>
      {status}
    </span>
  );
}
