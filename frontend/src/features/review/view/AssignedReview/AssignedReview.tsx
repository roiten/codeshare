import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { reviewsApi } from "../../api/reviewApi";
import { components } from "../../../../../api/schema";
import { ReviewItem } from "./view/ReviewItem";
import { ReviewFilters } from "./view/ReviewFilters";
import styles from './AssignedReviews.module.css';

type Review = components["schemas"]["ReviewResponse"];
type Patch = components["schemas"]["ReviewPatch"];

function useAssignedReviews(reviewerId: number | null) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (reviewerId != null) {
          setIsLoading(true);
          setError(null);
          
          const data = await reviewsApi.getPatchesByReviewerId(reviewerId);
          console.log("data:", data)
          setReviews(data as Review[]); 
        }
        else {
          console.error("Ошибка идентификации пользователя")
        }

      } catch (err) {
        console.error("Failed to fetch assigned reviews:", err);
        setError(err instanceof Error ? err : new Error("Неизвестная ошибка"));
      } finally {
        setIsLoading(false);
      }
    };

    if (reviewerId) {
      fetchData();
    }
  }, [reviewerId]);

  return { reviews, isLoading, error };
}

type AssignedReviewProps = {
  setReview?: (reviewId: number) => void;
}

function AssignedReview({setReview}: AssignedReviewProps) {
  const [reviewerId, setReviewerId] = useState<number | null>(null)
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      const user = await reviewsApi.getCurrentUserWithAuth()
      setReviewerId(user.id)
    }
    fetchUser()
  }, [])

  function openReview(reviewId: number) {
    if (setReview) {
      setReview(reviewId);
      return;
    }

    navigate(`/reviews/assigned/${reviewId}`);
  }

  const { reviews, isLoading, error } = useAssignedReviews(reviewerId);
  const [activeFilter, setActiveFilter] = useState<'all' | 'open' | 'answered' | 'closed'>('all');
  const [patchesMap, setPatchesMap] = useState<Record<number, Patch[]>>({});

  useEffect(() => {
    reviews.forEach(review => {
      if (review.id && !patchesMap[review.id]) {
        reviewsApi.getPatchesByReviewId(review.id).then(data => {
          setPatchesMap(prev => ({ ...prev, [review.id!]: data as Patch[] }));
        }).catch(err => {
          console.error(`Failed to fetch patches for review ${review.id}`, err);
        });
      }
    });
  }, [reviews]);

  const filteredReviews = reviews.filter(review => {
    if (activeFilter === 'all') return true;
    return review.status?.toLowerCase() === activeFilter;
  });

  const counts = {
    all: reviews.length,
    open: reviews.filter(r => r.status?.toLowerCase() === 'open').length,
    answered: reviews.filter(r => r.status?.toLowerCase() === 'answered').length,
    closed: reviews.filter(r => r.status?.toLowerCase() === 'closed').length,
  };

  if (isLoading) {
    return <div className={styles.container}>Загрузка данных...</div>;
  }

  if (error) {
    return <div className={styles.container}>Ошибка загрузки: {error.message}</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Назначенные код-ревью</h1>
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
              setReview={openReview} 
            />
          ))
        ) : (
          <div className={styles.reviewItem}>
            <span className={styles.meta}>Нет ревью для отображения</span>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        {filteredReviews.length} refs
      </div>
    </div>
  );
}

export {AssignedReview}
