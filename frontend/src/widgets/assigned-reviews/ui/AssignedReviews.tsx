import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ReviewMode } from "@/entities/review";
import { reviewsApi } from "@/entities/review";
import { ReviewItem } from "./ReviewItem";
import { ReviewFilters } from "@/features/review-filter";
import { useReviews } from "@/widgets/assigned-reviews/hooks/useReviews";
import { useReviewPatches } from "@/widgets/assigned-reviews/hooks/useReviewPatches";
import styles from "./AssignedReviews.module.css";
import {Spinner} from "@chakra-ui/react";

type AssignedReviewsProps = {
  mode: ReviewMode;
};

function AssignedReviews({ mode }: AssignedReviewsProps) {
  const [reviewerId, setReviewerId] = useState<number | null>(null);
  const navigate = useNavigate();

  function openReview(reviewId: number) {
    navigate(`/reviews/${reviewId}`);
  }

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await reviewsApi.getCurrentUserWithAuth();
        setReviewerId(user.id);
      } catch (error) {
        console.error("Failed to fetch user:", error);
      }
    };
    fetchUser();
  }, []);

  const { reviews, isLoading, error } = useReviews(mode, reviewerId);
  const patchesMap = useReviewPatches(reviews);

  const [activeFilter, setActiveFilter] = useState<'all'|'open'|'in_progress'|'answered'|'closed'>('all');

  const filteredReviews = reviews ? reviews.filter(review => {
    if (activeFilter === 'all') return true;
    return review.status?.toLowerCase() === activeFilter;
  }) : [];

  const counts = {
    all: reviews ? reviews.length : 0,
    open: reviews ? reviews.filter(r => r.status?.toLowerCase() === 'open').length : 0,
    in_progress: reviews ? reviews.filter(r => r.status?.toLowerCase() === 'in_progress').length : 0,
    answered: reviews ? reviews.filter(r => r.status?.toLowerCase() === 'answered').length : 0,
    closed: reviews ? reviews.filter(r => r.status?.toLowerCase() === 'closed').length : 0,
  };

  if (isLoading) {
    return <Spinner size="xl" color="blue.500" />
  }

  if (error) {
    return <div className={styles.container}>Ошибка загрузки: {error.message}</div>;
  }

  if (reviews === null) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>{mode === 'assigned' ? 'Assigned code-reviews' : 'My reviews'}</h1>
        </div>
        <div className={styles.reviewList}>
          <div className={styles.reviewItem}>
            <span className={styles.meta}>Can't find code-review. Maybe they didn't created</span>
          </div>
        </div>
        <div className={styles.footer}>
          0 refs
        </div>
      </div>
    );
  }

  const title = mode === 'assigned' ? 'Assigned code-reviews' : 'My reviews';

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>{title}</h1>
        <ReviewFilters
          activeFilter={activeFilter}
          counts={counts}
          onFilterChange={setActiveFilter}
        />
      </div>

      <div className={styles.reviewList}>
        {filteredReviews.length > 0 ? (
          filteredReviews.map(review => (
            <ReviewItem
              key={review.id}
              review={review}
              patches={review.id ? (patchesMap[review.id] || []) : []}
              setReview={() => review.id && openReview(review.id)}
            />
          ))
        ) : (
          <div className={styles.reviewItem}>
            <span className={styles.meta}>Don't have review dor demonstration </span>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        {filteredReviews.length} refs
      </div>
    </div>
  );
}

export { AssignedReviews };
