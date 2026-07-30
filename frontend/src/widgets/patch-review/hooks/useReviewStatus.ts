import { useState, useEffect } from 'react';
import { reviewsApi } from '@/entities/review';
import type { ReviewStatus, ReviewResponse } from '@/entities/review';

export function useReviewStatus(reviewId: number) {
  const [status, setStatus] = useState<ReviewStatus | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    reviewsApi
      .getById(reviewId)
      .then((review) => {
        if (isMounted) {
          const fetched = (review as ReviewResponse).status as
            ReviewStatus | undefined;
          setStatus(fetched);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch review status:', err);
        if (isMounted) {
          setError('Failed to load review status');
        }
      });

    return () => {
      isMounted = false;
    };
  }, [reviewId]);

  return {
    status,
    error,
  };
}
