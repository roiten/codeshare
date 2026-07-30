import { useState, useCallback } from 'react';
import { reviewsApi } from '@/entities/review';
import type { ReviewStatus } from '@/entities/review';

export function useChangeReviewStatus(
  reviewId: number,
  currentStatus: ReviewStatus
) {
  const [status, setStatus] = useState<ReviewStatus>(currentStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changeStatus = useCallback(
    async (newStatus: ReviewStatus) => {
      if (newStatus === status) return;

      setLoading(true);
      setError(null);

      try {
        await reviewsApi.setReviewStatus(reviewId, newStatus);
        setStatus(newStatus);
      } catch (err) {
        console.error('Failed to change review status:', err);
        setError('Failed to update status');
      } finally {
        setLoading(false);
      }
    },
    [reviewId, status]
  );

  return {
    status,
    loading,
    error,
    changeStatus,
  };
}
