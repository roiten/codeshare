import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { reviewsApi } from "../../api/reviewApi";
import { components } from "../../../../../api/schema";
import { ReviewItem } from "./view/ReviewItem";
import { ReviewFilters } from "./view/ReviewFilters";
import styles from './AssignedReviews.module.css';

type Review = components["schemas"]["ReviewResponse"];
type Patch = components["schemas"]["ReviewPatch"];
type ReviewMode = "assigned" | "my";

function useReviews(mode: ReviewMode, reviewerId: number | null) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        let data;
        if (mode === 'assigned') {
          if (!reviewerId) {
            throw new Error("ID рецензента не найден");
          }
          data = await reviewsApi.getPatchesByReviewerId(reviewerId);
        } else if (mode === 'my') {
          data = await reviewsApi.getMyReviews();
        } else {
          throw new Error("Неизвестный режим");
        }
        
        console.log("data:", data);
        setReviews(data as Review[]);
      } catch (err) {
        console.error(`Failed to fetch ${mode} reviews:`, err);
        setError(err instanceof Error ? err : new Error("Неизвестная ошибка"));
      } finally {
        setIsLoading(false);
      }
    };

    if (mode === 'assigned' && !reviewerId) {
      return;
    }

    fetchData();
  }, [mode, reviewerId]);

  return { reviews, isLoading, error };
}
type AssignedReviewProps = {
  mode: ReviewMode;
}

function AssignedReview({mode}: AssignedReviewProps) {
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

  const [activeFilter, setActiveFilter] = useState<'all' | 'open' | 'answered' | 'closed'>('all');
  const [patchesMap, setPatchesMap] = useState<Record<number, Patch[]>>({});

  useEffect(() => {
    reviews.forEach(review => {
      if (review.id && !patchesMap[review.id]) {
        reviewsApi.getPatchesByReviewId(review.id)
          .then(data => {
            setPatchesMap(prev => ({ ...prev, [review.id!]: data as Patch[] }));
          })
          .catch(err => {
            console.error(`Failed to fetch patches for review ${review.id}`, err);
          });
      }
    });
  }, [reviews, patchesMap]);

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

  const title = mode === 'assigned' ? 'Назначенные код-ревью' : 'Мои код-ревью';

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
