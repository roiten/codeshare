import React from 'react';
import styles from '../AssignedReviews.module.css';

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